import secteurRepository from '../repositories/secteurRepository.js';

export const getSecteurs = (activeOnly = false) => secteurRepository.findAll(activeOnly);
