import express from 'express';
import * as statisticsController from '../controllers/statisticsController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validatePeriod } from '../validators/statisticValidator.js';

const router = express.Router();

router.get('/secteurs', protect, authorize('client'), validatePeriod, statisticsController.getSectorStats);

export default router;
