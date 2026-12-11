import express from 'express';
import * as technicianController from '../controllers/technicianController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validatePosition, validateAvailability } from '../validators/technicianValidator.js';

const router = express.Router();


router.use(protect, authorize('technicien'));

router.patch('/me/position', validatePosition, technicianController.updatePosition);
router.patch('/me/disponibilite', validateAvailability, technicianController.updateAvailability);

export default router;