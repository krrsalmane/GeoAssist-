import Intervention from '../models/Intervention.js';
import Site from '../models/Site.js';
import AppError from '../utils/AppError.js';
import * as technicianService from './technicianService.js';
import * as geolocationService from './geolocationService.js';

// Création d'un signalement par un client
export const createIntervention = async (user, data) => {
  const site = await Site.findById(data.site).populate('secteur');

  if (!site) {
    throw new AppError('Site introuvable', 404);
  }

  // Le site doit appartenir au client connecté
  if (!site.client.equals(user._id)) {
    throw new AppError('Accès refusé', 403);
  }

  // Pas de nouveau signalement dans un secteur désactivé
  if (!site.secteur.isActive) {
    throw new AppError('Ce secteur est désactivé : signalement impossible', 400);
  }

  const now = new Date();

  return Intervention.create({
    title: data.title,
    description: data.description,
    client: user._id,                // vient de la session
    site: site._id,
    secteur: site.secteur._id,       // copié depuis le site
    location: site.location,         // copié depuis le site (pour $geoNear)
    createdAt: now,
    history: [{ status: 'a_prendre_en_charge', actor: user._id, date: now }],
  });
};

// Liste : interventions du client OU missions du technicien
export const listInterventions = async (user, query) => {
  const filter = user.role === 'client' ? { client: user._id } : { technicien: user._id };

  if (query.status) filter.status = query.status;
  if (query.secteur) filter.secteur = query.secteur;

  return Intervention.find(filter)
    .select('-notes -history')
    .populate('site', 'name address')
    .populate('secteur', 'code libelle')
    .sort({ createdAt: -1 });
};

// Trouve une intervention seulement si l'utilisateur y participe
// (client auteur ou technicien affecté). Réutilisée plus tard pour les notes.
export const findAccessibleIntervention = async (user, id) => {
  const intervention = await Intervention.findById(id);

  if (!intervention) {
    throw new AppError('Intervention introuvable', 404);
  }

  const isAuthor = intervention.client.equals(user._id);
  const isAssignedTech = intervention.technicien && intervention.technicien.equals(user._id);

  if (!isAuthor && !isAssignedTech) {
    throw new AppError('Accès refusé', 403);
  }

  return intervention;
};

// Détail complet : site, statut, historique et notes
export const getIntervention = async (user, id) => {
  const intervention = await findAccessibleIntervention(user, id);

  await intervention.populate([
    { path: 'site', select: 'name address location' },
    { path: 'secteur', select: 'code libelle isActive' },
    { path: 'client', select: 'name email' },
    { path: 'technicien', select: 'name email' },
    { path: 'history.actor', select: 'name role' },
    { path: 'notes.author', select: 'name role' },
  ]);

  return intervention;
};

// Recherche des demandes proches de la dernière position du technicien
export const findNearby = async (user, radiusKm) => {
  await technicianService.checkEligibility(user);
  return geolocationService.findNearbyInterventions(user.location, radiusKm);
};

// Prise en charge d'une demande par un technicien
export const takeCharge = async (user, interventionId, radiusKm) => {
  // 1. Le serveur revérifie : disponible, position, aucune mission active
  await technicianService.checkEligibility(user);

  const [longitude, latitude] = user.location.coordinates;
  const now = new Date();

  // 2. Mise à jour ATOMIQUE : le filtre vérifie le statut et le rayon,
  //    donc si deux techniciens essaient en même temps, un seul réussit.
  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      status: 'a_prendre_en_charge',
      location: { $geoWithin: { $centerSphere: [[longitude, latitude], radiusKm / 6378.1] } },
    },
    {
      $set: { status: 'affectee', technicien: user._id },
      $push: { history: { status: 'affectee', actor: user._id, date: now } },
    },
    { new: true }
  );

  if (intervention) {
    return intervention;
  }

  // 3. Échec : on cherche pourquoi pour renvoyer le bon code
  const existing = await Intervention.findById(interventionId);

  if (!existing) {
    throw new AppError('Intervention introuvable', 404);
  }

  if (existing.status !== 'a_prendre_en_charge') {
    throw new AppError("Cette intervention n'est plus disponible", 409);
  }

  throw new AppError('Cette intervention est hors du rayon choisi', 400);
};

// Statut requis AVANT chaque statut cible
const previousStatus = {
  en_cours: 'affectee',
  terminee: 'en_cours',
};

// Démarrer (affectee -> en_cours) ou terminer (en_cours -> terminee) une mission
export const changeStatus = async (user, interventionId, targetStatus) => {
  const intervention = await Intervention.findById(interventionId);

  if (!intervention) {
    throw new AppError('Intervention introuvable', 404);
  }

  // Seul le technicien affecté peut changer le statut
  if (!intervention.technicien || !intervention.technicien.equals(user._id)) {
    throw new AppError('Accès refusé', 403);
  }

  // Transition invalide (ex: terminer avant de démarrer) -> 409
  if (intervention.status !== previousStatus[targetStatus]) {
    throw new AppError(`Transition invalide : ${intervention.status} -> ${targetStatus}`, 409);
  }

  const now = new Date();
  const update = {
    $set: { status: targetStatus },
    $push: { history: { status: targetStatus, actor: user._id, date: now } },
  };

  // La clôture enregistre sa date
  if (targetStatus === 'terminee') {
    update.$set.closedAt = now;
  }

  // Le filtre sur le statut protège contre deux requêtes en même temps
  const updated = await Intervention.findOneAndUpdate(
    { _id: interventionId, status: previousStatus[targetStatus] },
    update,
    { new: true }
  );

  if (!updated) {
    throw new AppError('Transition invalide', 409);
  }

  return updated;
};

// Ajouter une note au journal (client auteur ou technicien affecté)
export const addNote = async (user, interventionId, text) => {
  const intervention = await findAccessibleIntervention(user, interventionId);

  // Plus de notes après la clôture
  if (intervention.status === 'terminee') {
    throw new AppError('Intervention terminée : impossible d\'ajouter une note', 409);
  }

  // L'auteur et la date sont ajoutés par le serveur
  intervention.notes.push({ text, author: user._id, date: new Date() });
  await intervention.save();

  return intervention.notes[intervention.notes.length - 1];
};