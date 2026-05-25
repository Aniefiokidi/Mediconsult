import { Router } from 'express';
import { authenticate, requireRole, requirePasswordChanged } from '../middleware/auth';
import * as ctrl from '../controllers/store.controller';

const router = Router();

router.get('/products', ctrl.getProducts);
router.get('/products/:id', ctrl.getProductById);

router.get('/orders', authenticate, requireRole('PATIENT'), requirePasswordChanged, ctrl.getMyOrders);
router.post('/orders', authenticate, requireRole('PATIENT'), requirePasswordChanged, ctrl.createOrder);

export default router;
