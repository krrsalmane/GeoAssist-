import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getToken = () => localStorage.getItem('token');
export const setToken = (token) => localStorage.setItem('token', token);
export const removeToken = () => localStorage.removeItem('token');

const api = axios.create({
  baseURL: API_URL,
});

// Ajoute le token JWT dans chaque requête
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Retourne directement response.data et simplifie les erreurs
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (status === 401 && url !== '/auth/login') {
      removeToken();
      window.location.href = '/login';
    }

    const message =
      error.response?.data?.message ||
      (error.response ? 'Erreur serveur' : 'Impossible de joindre le serveur');

    return Promise.reject(new Error(message));
  }
);

export default api;
