import Intervention from '../models/Intervention.js';
import Secteur from '../models/Secteur.js';

export const getSectorStats = async (clientId) => {
  return Intervention.aggregate([
    { $match: { client: clientId } },
    { $group: { _id: '$secteur' } },
    { $lookup: { from: Secteur.collection.name, localField: '_id', foreignField: '_id', as: 'secteurInfo' } },
    { $unwind: '$secteurInfo' },
    {
      $project: {
        _id: 0,
        secteurId: '$_id',
        code: '$secteurInfo.code',
        libelle: '$secteurInfo.libelle',
        isActive: '$secteurInfo.isActive',
      },
    },
    { $sort: { code: 1 } },
  ]);
};