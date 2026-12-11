import express from 'express';
import * as secteurController from '../controllers/secteurController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('client'), secteurController.getSecteurs);

export default router;