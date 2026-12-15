import Intervention from '../models/Intervention.js';
import Site from '../models/Site.js';
import Secteur from '../models/Secteur.js';

const interventionRepository = {
  create(data) {
    return Intervention.create(data);
  },

  findForList(filter) {
    return Intervention.find(filter)
      .select('-notes -history')
      .populate('site', 'name address')
      .populate('secteur', 'code libelle')
      .sort({ createdAt: -1 });
  },

  findById(id) {
    return Intervention.findById(id);
  },

  populateDetails(intervention) {
    return intervention.populate([
      { path: 'site', select: 'name address location' },
      { path: 'secteur', select: 'code libelle isActive' },
      { path: 'client', select: 'name email' },
      { path: 'technicien', select: 'name email' },
      { path: 'history.actor', select: 'name role' },
      { path: 'notes.author', select: 'name role' },
    ]);
  },

  findOneAndUpdate(filter, update) {
    return Intervention.findOneAndUpdate(filter, update, { new: true });
  },

  exists(filter) {
    return Intervention.exists(filter);
  },

  save(intervention) {
    return intervention.save();
  },

  findNearby(location, radiusKm) {
    const [longitude, latitude] = location.coordinates;

    return Intervention.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [longitude, latitude] },
          distanceField: 'distance',
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: { status: 'a_prendre_en_charge' },
        },
      },
      { $limit: 5 },
      { $lookup: { from: Site.collection.name, localField: 'site', foreignField: '_id', as: 'siteInfo' } },
      { $lookup: { from: Secteur.collection.name, localField: 'secteur', foreignField: '_id', as: 'secteurInfo' } },
      { $unwind: '$siteInfo' },
      { $unwind: '$secteurInfo' },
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
  },

  getSectorStats(match) {
    return Intervention.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$secteur',
          total: { $sum: 1 },
          terminees: { $sum: { $cond: [{ $eq: ['$status', 'terminee'] }, 1, 0] } },
          delaiMoyen: {
            $avg: {
              $cond: [
                { $eq: ['$status', 'terminee'] },
                { $divide: [{ $subtract: ['$closedAt', '$createdAt'] }, 60000] },
                null,
              ],
            },
          },
        },
      },
      { $lookup: { from: Secteur.collection.name, localField: '_id', foreignField: '_id', as: 'secteurInfo' } },
      { $unwind: '$secteurInfo' },
      {
        $project: {
          _id: 0,
          secteurId: '$_id',
          code: '$secteurInfo.code',
          libelle: '$secteurInfo.libelle',
          isActive: '$secteurInfo.isActive',
          total: 1,
          terminees: 1,
          delaiMoyen: { $round: ['$delaiMoyen', 1] },
        },
      },
      { $sort: { code: 1 } },
    ]);
  },
};

export default interventionRepository;
