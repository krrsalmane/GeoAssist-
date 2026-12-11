import api from './api.js';

export const getInterventions = ({ status, secteur } = {}) => {
  const params = {};
  if (status) params.status = status;
  if (secteur) params.secteur = secteur;
  return api.get('/interventions', { params });
};

export const getIntervention = (id) => api.get(`/interventions/${id}`);

export const createIntervention = (data) => api.post('/interventions', data);

export const getNearbyInterventions = (rayon) =>
  api.get('/interventions/proches', { params: { rayon } });

export const takeCharge = (id, rayon) =>
  api.patch(`/interventions/${id}/prise-en-charge`, { rayon });

export const changeStatus = (id, status) =>
  api.patch(`/interventions/${id}/statut`, { status });

export const addNote = (id, text) =>
  api.post(`/interventions/${id}/notes`, { text });

export const getSectorStats = (debut, fin) => {
  const params = {};
  if (debut) params.debut = debut;
  if (fin) params.fin = fin;
  return api.get('/statistiques/secteurs', { params });
};
