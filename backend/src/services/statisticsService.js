import Intervention from '../models/Intervention.js';
import Secteur from '../models/Secteur.js';

export const getSectorStats = async (clientId) => {
  return Intervention.aggregate([
    { $match: { client: clientId } },
    { $group: { _id: '$secteur', total: { $sum: 1 }, terminees: { $sum: { $cond: [{ $eq: ['$status', 'terminee'] }, 1, 0] } }, delaiMoyen: { $avg: { $cond: [{ $eq: ['$status', 'terminee'] }, { $divide: [{ $subtract: ['$closedAt', '$createdAt'] }, 60000] }, null] } } } },
    { $lookup: { from: Secteur.collection.name, localField: '_id', foreignField: '_id', as: 'secteurInfo' } },
    { $unwind: '$secteurInfo' },
    {
      $project: {
        _id: 0,
        secteurId: '$_id',
        code: '$secteurInfo.code',
        libelle: '$secteurInfo.libelle',
        total: 1,
        terminees: 1,
        delaiMoyen: { $round: ['$delaiMoyen', 1] },
        isActive: '$secteurInfo.isActive',
      },
    },
    { $sort: { code: 1 } },
  ]);
};