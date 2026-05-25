import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import * as ctrl from '../controllers/admin.controller';

const router = Router();
router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', ctrl.getStats);

router.get('/doctors', ctrl.getDoctors);
router.post('/doctors', ctrl.createDoctor);
router.put('/doctors/:id', ctrl.updateDoctor);
router.patch('/doctors/:id/verify', ctrl.verifyDoctor);
router.patch('/doctors/:id/suspend', ctrl.suspendDoctor);

router.get('/patients', ctrl.getPatients);
router.patch('/patients/:id/suspend', ctrl.suspendPatient);

router.get('/bookings', ctrl.getBookings);
router.patch('/bookings/:id/refund', ctrl.refundBooking);

router.get('/store/products', ctrl.getProducts);
router.post('/store/products', ctrl.createProduct);
router.put('/store/products/:id', ctrl.updateProduct);
router.delete('/store/products/:id', ctrl.deleteProduct);
router.get('/store/orders', ctrl.getOrders);
router.patch('/store/orders/:id', ctrl.updateOrderStatus);

router.get('/subscriptions/plans', ctrl.getSubscriptionPlans);
router.post('/subscriptions/plans', ctrl.createSubscriptionPlan);
router.put('/subscriptions/plans/:id', ctrl.updateSubscriptionPlan);

router.get('/blog/articles', ctrl.getArticles);
router.patch('/blog/articles/:id/publish', ctrl.publishArticle);

router.get('/earnings', ctrl.getEarnings);

export default router;
