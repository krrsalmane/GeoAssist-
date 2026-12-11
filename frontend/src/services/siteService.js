import api from './api.js';

export const getSecteurs = (activeOnly = false) =>
  api.get('/secteurs', {
    params: activeOnly ? { active: 'true' } : undefined,
  });

export const getSites = () => api.get('/sites');

export const createSite = (data) => api.post('/sites', data);

export const updateSite = (id, data) => api.patch(`/sites/${id}`, data);
