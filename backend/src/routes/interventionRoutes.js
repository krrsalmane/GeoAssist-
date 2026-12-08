import express from 'express';
import * as interventionController from '../controllers/interventionController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import {
  validateCreateIntervention,
  validateListFilters,
  validateRadius,
  validateStatusChange,
  validateNote,
} from '../validators/interventionValidator.js';

const router = express.Router();

// Toutes les routes ici demandent d'être connecté
router.use(protect);

router.post('/', authorize('client'), validateCreateIntervention, interventionController.createIntervention);
router.get('/', validateListFilters, interventionController.listInterventions);

// IMPORTANT : /proches doit rester AVANT /:id
router.get('/proches', authorize('technicien'), validateRadius, interventionController.getNearby);

router.get('/:id', interventionController.getIntervention);
router.patch('/:id/prise-en-charge', authorize('technicien'), validateRadius, interventionController.takeCharge);
router.patch('/:id/statut', authorize('technicien'), validateStatusChange, interventionController.changeStatus);
router.post('/:id/notes', validateNote, interventionController.addNote);

export default router;