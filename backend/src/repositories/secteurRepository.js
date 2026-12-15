import Secteur from '../models/Secteur.js';

const secteurRepository = {
  findById(id) {
    return Secteur.findById(id);
  },

  findAll(activeOnly = false) {
    const filter = activeOnly ? { isActive: true } : {};
    return Secteur.find(filter).sort('code');
  },
};

export default secteurRepository;
