import Intervention from '../models/Intervention.js';
import Site from '../models/Site.js';
import Secteur from '../models/Secteur.js';

// Jusqu'à 5 interventions à prendre en charge, de la plus proche à la plus éloignée
export const findNearbyInterventions = async (location, radiusKm) => {
  const [longitude, latitude] = location.coordinates;

  return Intervention.aggregate([
    // 1. $geoNear doit être la première étape
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [longitude, latitude] },
        distanceField: 'distance',        // distance en mètres
        maxDistance: radiusKm * 1000,     // rayon choisi (km -> mètres)
        spherical: true,
        query: { status: 'a_prendre_en_charge' }, // exclut affectées, en cours et terminées
      },
    },

    // 2. Maximum 5 résultats (déjà triés par distance croissante)
    { $limit: 5 },

    // 3. Récupérer le nom du site et le secteur
    { $lookup: { from: Site.collection.name, localField: 'site', foreignField: '_id', as: 'siteInfo' } },
    { $lookup: { from: Secteur.collection.name, localField: 'secteur', foreignField: '_id', as: 'secteurInfo' } },
    { $unwind: '$siteInfo' },
    { $unwind: '$secteurInfo' },

    // 4. Garder uniquement les infos utiles, distance en km
    {
      $project: {
        _id: 1,
        title: 1,
        siteName: '$siteInfo.name',
        secteur: '$secteurInfo.libelle',
        distanceKm: { $round: [{ $divide: ['$distance', 1000] }, 2] },
      },
    },
  ]);
};