import AppError from '../utils/AppError.js';


const notFound = (req, res, next) => {
  next(new AppError(`Route introuvable : ${req.originalUrl}`, 404));
};


const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Erreur serveur';

  
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }

  
  if (err.name === 'CastError') {
    status = 400;
    message = 'Identifiant invalide';
  }

  
  if (err.code === 11000) {
    status = 409;
    message = 'Cette valeur existe déjà';
  }

  
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Session invalide ou expirée';
  }

  res.status(status).json({ message });
};

export { notFound, errorHandler };
