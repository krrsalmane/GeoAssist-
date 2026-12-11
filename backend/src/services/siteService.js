import Site from '../models/Site.js';
import Secteur from '../models/Secteur.js';
import Intervention from '../models/Intervention.js';
import AppError from '../utils/AppError.js';

// Le secteur doit exister et être actif
const checkActiveSecteur = async (secteurId) => {
  const secteur = await Secteur.findById(secteurId);

  if (!secteur || !secteur.isActive) {
    throw new AppError('Secteur invalide ou inactif', 400);
  }
};

// Sites du client connecté uniquement
export const getClientSites = async (clientId) => {
  return Site.find({ client: clientId }).populate('secteur', 'code libelle isActive');
};

export const createSite = async (clientId, data) => {
  await checkActiveSecteur(data.secteur);

  // Le client vient de la session, jamais du body
  return Site.create({
    name: data.name,
    address: data.address,
    secteur: data.secteur,
    location: data.location,
    client: clientId,
  });
};

export const updateSite = async (clientId, siteId, data) => {
  const site = await Site.findById(siteId);

  if (!site) {
    throw new AppError('Site introuvable', 404);
  }

  // Le site doit appartenir au client connecté
  if (!site.client.equals(clientId)) {
    throw new AppError('Accès refusé', 403);
  }

  // Le nom et l'adresse sont toujours modifiables
  if (data.name !== undefined) site.name = data.name;
  if (data.address !== undefined) site.address = data.address;

  // Le point et le secteur sont figés dès le premier signalement
  if (data.location !== undefined || data.secteur !== undefined) {
    const hasInterventions = await Intervention.exists({ site: site._id });

    if (hasInterventions) {
      throw new AppError('Le point et le secteur ne sont plus modifiables après le premier signalement', 409);
    }

    if (data.location !== undefined) site.location = data.location;

    if (data.secteur !== undefined) {
      await checkActiveSecteur(data.secteur);
      site.secteur = data.secteur;
    }
  }

  await site.save(); 
  return site;
};