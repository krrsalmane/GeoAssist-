import * as interventionService from '../services/interventionService.js';

// POST /api/interventions
export const createIntervention = async (req, res) => {
  const intervention = await interventionService.createIntervention(req.user, req.body);
  res.status(201).json(intervention);
};

// GET /api/interventions?status=...&secteur=...
export const listInterventions = async (req, res) => {
  const interventions = await interventionService.listInterventions(req.user, req.query);
  res.json(interventions);
};

// GET /api/interventions/:id
export const getIntervention = async (req, res) => {
  const intervention = await interventionService.getIntervention(req.user, req.params.id);
  res.json(intervention);
};

// GET /api/interventions/proches?rayon=10
export const getNearby = async (req, res) => {
  const results = await interventionService.findNearby(req.user, Number(req.query.rayon));
  res.json(results);
};

// PATCH /api/interventions/:id/prise-en-charge   body : { "rayon": 10 }
export const takeCharge = async (req, res) => {
  const intervention = await interventionService.takeCharge(
    req.user,
    req.params.id,
    Number(req.body.rayon)
  );
  res.json(intervention);
};

// PATCH /api/interventions/:id/statut   body : { "status": "en_cours" }
export const changeStatus = async (req, res) => {
  const intervention = await interventionService.changeStatus(req.user, req.params.id, req.body.status);
  res.json(intervention);
};

// POST /api/interventions/:id/notes   body : { "text": "..." }
export const addNote = async (req, res) => {
  const note = await interventionService.addNote(req.user, req.params.id, req.body.text);
  res.status(201).json(note);
};