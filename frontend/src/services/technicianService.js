import api from './api.js';

export const updatePosition = (location) =>
  api.patch('/techniciens/me/position', { location });

export const updateAvailability = (isAvailable) =>
  api.patch('/techniciens/me/disponibilite', { isAvailable });
