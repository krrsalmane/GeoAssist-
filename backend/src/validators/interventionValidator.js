import AppError from '../utils/AppError.js';
import { statuses } from '../models/Intervention.js';


export const validateCreateIntervention = (req, res, next) => {
  const { title, description, site } = req.body;

  if (!title || !description || !site) {
    throw new AppError('title, description et site sont obligatoires', 400);
  }

  next();
};


export const validateListFilters = (req, res, next) => {
  const { status } = req.query;

  if (status && !statuses.includes(status)) {
    throw new AppError(`Statut invalide. Valeurs possibles : ${statuses.join(', ')}`, 400);
  }

  next();
};


export const validateRadius = (req, res, next) => {
  const radius = Number(req.query.rayon ?? req.body.rayon);

  if (Number.isNaN(radius) || radius < 0.1 || radius > 50) {
    throw new AppError('rayon obligatoire : un nombre entre 0.1 et 50 (km)', 400);
  }

  next();
};


export const validateStatusChange = (req, res, next) => {
  const { status } = req.body;

  if (status !== 'en_cours' && status !== 'terminee') {
    throw new AppError('status doit être "en_cours" ou "terminee"', 400);
  }

  next();
};


export const validateNote = (req, res, next) => {
  const { text } = req.body;

  if (typeof text !== 'string' || text.trim().length < 1 || text.trim().length > 1000) {
    throw new AppError('Le texte de la note doit contenir entre 1 et 1000 caractères', 400);
  }

  next();
};