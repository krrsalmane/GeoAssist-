import AppError from '../utils/AppError.js';


export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('E-mail et mot de passe obligatoires', 400);
  }

  next();
};