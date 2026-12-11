import AppError from '../utils/AppError.js';


export const validatePeriod = (req, res, next) => {
  const { debut, fin } = req.query;

  const debutDate = debut ? new Date(debut) : null;
  const finDate = fin ? new Date(fin) : null;

  if ((debutDate && Number.isNaN(debutDate.getTime())) || (finDate && Number.isNaN(finDate.getTime()))) {
    throw new AppError('debut et fin doivent être des dates valides (ex: 2026-12-31)', 400);
  }

  if (debutDate && finDate && debutDate > finDate) {
    throw new AppError('debut doit être avant fin', 400);
  }

  next();
};