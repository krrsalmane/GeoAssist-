import AppError from '../utils/AppError.js';


export const validateCreateSite = (req, res, next) => {
  const { name, address, secteur, location } = req.body;

  if (!name || !address || !secteur || !location) {
    throw new AppError('name, address, secteur et location sont obligatoires', 400);
  }

  next();
};


export const validateUpdateSite = (req, res, next) => {
  const { name, address, secteur, location } = req.body;

  if (name === undefined && address === undefined && secteur === undefined && location === undefined) {
    throw new AppError('Aucun champ à modifier', 400);
  }

  next();
};