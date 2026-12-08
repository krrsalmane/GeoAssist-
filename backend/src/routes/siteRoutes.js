import express from 'express';
import * as siteController from '../controllers/siteController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { validateCreateSite, validateUpdateSite } from '../validators/siteValidator.js';

const router = express.Router();

router.use(protect, authorize('client'));

router.get('/', siteController.getSites);
router.post('/', validateCreateSite, siteController.createSite);
router.patch('/:id', validateUpdateSite, siteController.updateSite);

export default router;