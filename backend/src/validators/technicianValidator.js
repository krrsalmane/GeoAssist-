import AppError from '../utils/AppError.js';


export const validatePosition = (req, res, next) => {
  if (!req.body.location) {
    throw new AppError('La position (location) est obligatoire', 400);
  }
  next();
};


export const validateAvailability = (req, res, next) => {
  if (typeof req.body.isAvailable !== 'boolean') {
    throw new AppError('isAvailable doit être true ou false', 400);
  }
  next();
};