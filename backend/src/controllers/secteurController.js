import Secteur from '../models/Secteur.js';


export const getSecteurs = async (req, res) => {
  const filter = {};

  if (req.query.active === 'true') {
    filter.isActive = true;
  }

  const secteurs = await Secteur.find(filter).sort('code');
  res.json(secteurs);
};