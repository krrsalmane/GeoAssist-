import Intervention from '../models/Intervention.js';
import Secteur from '../models/Secteur.js';

export const getSectorStats = async (clientId, debut, fin) => {
  const match = { client: clientId };

  if (debut || fin) {
    match.createdAt = {};

    if (debut) {
      const start = new Date(debut);
      start.setUTCHours(0, 0, 0, 0);
      match.createdAt.$gte = start;
    }

    if (fin) {
      const end = new Date(fin);
      end.setUTCHours(23, 59, 59, 999);
      match.createdAt.$lte = end;
    }
  }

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
};