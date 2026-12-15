import Site from '../models/Site.js';

const siteRepository = {
  findById(id) {
    return Site.findById(id);
  },

  findByIdWithSecteur(id) {
    return Site.findById(id).populate('secteur');
  },

  findByClient(clientId) {
    return Site.find({ client: clientId }).populate('secteur', 'code libelle isActive');
  },

  create(data) {
    return Site.create(data);
  },

  save(site) {
    return site.save();
  },
};

export default siteRepository;
