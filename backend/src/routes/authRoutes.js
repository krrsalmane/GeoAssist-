import express from 'express';
import * as authController from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { validateLogin } from '../validators/authValidator.js';

const router = express.Router();

router.post('/login', validateLogin, authController.login);
router.get('/me', protect, authController.me);

export default router;