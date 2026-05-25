import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import rateLimit from 'express-rate-limit';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many attempts' });

router.post('/register', limiter, ctrl.register);
router.post('/login', limiter, ctrl.login);
router.post('/logout', ctrl.logout);
router.post('/refresh', ctrl.refresh);
router.post('/change-password', authenticate, ctrl.changePassword);
router.post('/forgot-password', limiter, ctrl.forgotPassword);

export default router;
