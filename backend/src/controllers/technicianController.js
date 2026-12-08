import * as technicianService from '../services/technicianService.js';


export const updatePosition = async (req, res) => {
  const user = await technicianService.updatePosition(req.user, req.body.location);
  res.json({
    location: user.location,
    positionUpdatedAt: user.positionUpdatedAt,
  });
};


export const updateAvailability = async (req, res) => {
  const user = await technicianService.updateAvailability(req.user, req.body.isAvailable);
  res.json({ isAvailable: user.isAvailable });
};