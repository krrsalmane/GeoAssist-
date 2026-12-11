import * as statisticsService from '../services/statisticsService.js';

// GET /api/statistiques/secteurs?debut=...&fin=...
export const getSectorStats = async (req, res) => {
  const { debut, fin } = req.query;
  const stats = await statisticsService.getSectorStats(req.user._id, debut, fin);
  res.json(stats);
};