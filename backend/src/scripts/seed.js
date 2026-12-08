import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Secteur from '../models/Secteur.js';
import Site from '../models/Site.js';
import Intervention from '../models/Intervention.js';

// ---------- Petits outils ----------
const point = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] }); // [longitude, latitude]
const minutes = (n) => n * 60 * 1000;
const hoursAgo = (n) => new Date(Date.now() - n * 60 * minutes(1));
const daysAgo = (n) => hoursAgo(n * 24);

// Construit l'historique selon le statut final
const buildHistory = (clientId, tech, status, createdAt, durationMin) => {
  const history = [{ status: 'a_prendre_en_charge', actor: clientId, date: createdAt }];
  if (status === 'a_prendre_en_charge') return history;

  history.push({ status: 'affectee', actor: tech._id, date: new Date(createdAt.getTime() + minutes(5)) });
  if (status === 'affectee') return history;

  history.push({ status: 'en_cours', actor: tech._id, date: new Date(createdAt.getTime() + minutes(10)) });
  if (status === 'en_cours') return history;

  history.push({ status: 'terminee', actor: tech._id, date: new Date(createdAt.getTime() + minutes(durationMin)) });
  return history;
};

// Construit une intervention à partir d'un site
const makeIntervention = (title, description, site, status, tech, createdAt, durationMin) => ({
  title,
  description,
  client: site.client,
  site: site._id,
  secteur: site.secteur,
  technicien: tech ? tech._id : null,
  location: site.location, // copie de la position du site
  status,
  createdAt,
  closedAt: status === 'terminee' ? new Date(createdAt.getTime() + minutes(durationMin)) : null,
  history: buildHistory(site.client, tech, status, createdAt, durationMin),
});

// ---------- Seed ----------
const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connecté');

  // 1. Vider les collections
  await Promise.all([
    Intervention.deleteMany(),
    Site.deleteMany(),
    Secteur.deleteMany(),
    User.deleteMany(),
  ]);

  // 2. Secteurs (RABAT est inactif)
  const [nord, sud, rabat] = await Secteur.insertMany([
    { code: 'CASA-NORD', libelle: 'Casablanca Nord' },
    { code: 'CASA-SUD', libelle: 'Casablanca Sud' },
    { code: 'RABAT', libelle: 'Rabat', isActive: false },
  ]);

  // 3. Utilisateurs (User.create pour que le mot de passe soit haché)
  const [client1, client2, tech1, tech2] = await User.create([
    { name: 'Client Un', email: 'client1@geoassist.com', password: 'password123', role: 'client' },
    { name: 'Client Deux', email: 'client2@geoassist.com', password: 'password123', role: 'client' },
    {
      // Disponible, position au centre de Casablanca
      name: 'Technicien Un',
      email: 'tech1@geoassist.com',
      password: 'password123',
      role: 'technicien',
      isAvailable: true,
      location: point(-7.5898, 33.5731),
      positionUpdatedAt: new Date(),
    },
    {
      // Disponible mais déjà occupé (mission en cours plus bas)
      name: 'Technicien Deux',
      email: 'tech2@geoassist.com',
      password: 'password123',
      role: 'technicien',
      isAvailable: true,
      location: point(-7.5358, 33.5731),
      positionUpdatedAt: new Date(),
    },
  ]);

  // 4. Sites (distances calculées depuis la position du technicien 1)
  const [siteA, siteB, siteC, siteD, siteE, siteF] = await Site.insertMany([
    { name: 'Usine Maarif', address: 'Bd Zerktouni, Casablanca', client: client1._id, secteur: nord._id, location: point(-7.5898, 33.5821) }, // ~1 km
    { name: 'Entrepôt Ain Sebaa', address: 'Zone industrielle, Casablanca', client: client1._id, secteur: nord._id, location: point(-7.5898, 33.6001) }, // ~3 km
    { name: 'Agence Bouskoura', address: 'Route de Bouskoura, Casablanca', client: client1._id, secteur: sud._id, location: point(-7.5898, 33.5011) }, // ~8 km
    { name: 'Hôtel Anfa', address: 'Bd de la Corniche, Casablanca', client: client2._id, secteur: sud._id, location: point(-7.5358, 33.5731) }, // ~5 km
    { name: 'Clinique Mohammedia', address: 'Av. Hassan II, Mohammedia', client: client2._id, secteur: nord._id, location: point(-7.5898, 33.7081) }, // ~15 km
    { name: 'Bureau Rabat Agdal', address: 'Av. Fal Ould Oumeir, Rabat', client: client2._id, secteur: rabat._id, location: point(-6.8498, 34.0209) }, // ~87 km
  ]);

  // 5. Interventions
  const interventions = [
    // --- À prendre en charge (proches) ---
    makeIntervention('Panne de climatisation', 'La climatisation ne démarre plus', siteA, 'a_prendre_en_charge', null, hoursAgo(5)),
    makeIntervention('Ascenseur bloqué', 'Ascenseur arrêté au 2e étage', siteB, 'a_prendre_en_charge', null, hoursAgo(4)),
    makeIntervention('Onduleur en panne', "L'onduleur sonne en continu", siteD, 'a_prendre_en_charge', null, hoursAgo(3)),
    makeIntervention('Fuite circuit de refroidissement', 'Fuite visible sous la machine', siteC, 'a_prendre_en_charge', null, hoursAgo(2)),
    makeIntervention('Groupe électrogène HS', 'Ne démarre pas lors des coupures', siteE, 'a_prendre_en_charge', null, hoursAgo(2)),
    makeIntervention('Imprimante réseau hors service', 'Plus de connexion réseau', siteA, 'a_prendre_en_charge', null, hoursAgo(1)),

    // --- À prendre en charge mais trop loin (~87 km) ---
    makeIntervention('Serveur inaccessible', 'Le serveur ne répond plus', siteF, 'a_prendre_en_charge', null, hoursAgo(6)),

    // --- En cours (technicien 2 est donc occupé) ---
    {
      ...makeIntervention('Panne de la pompe', 'Pompe principale arrêtée', siteD, 'en_cours', tech2, hoursAgo(8), 0),
      notes: [{ text: 'Pièce de rechange commandée.', author: tech2._id, date: hoursAgo(6) }],
    },

    // --- Terminées (30 min et 90 min) sur le client 1, secteur CASA-SUD ---
    makeIntervention('Remplacement du routeur', 'Routeur défectueux', siteC, 'terminee', tech1, daysAgo(3), 30),
    makeIntervention('Réparation du compresseur', 'Bruit anormal du compresseur', siteC, 'terminee', tech1, daysAgo(2), 90),
  ];

  await Intervention.insertMany(interventions);

  // 6. S'assurer que les index (dont 2dsphere) existent
  await Intervention.syncIndexes();

  console.log('Seed terminé :');
  console.log('- 4 utilisateurs, 3 secteurs, 6 sites, 10 interventions');
  console.log('- Mot de passe de tous les comptes : password123');

  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error('Erreur seed :', error.message);
  await mongoose.disconnect();
  process.exit(1);
});