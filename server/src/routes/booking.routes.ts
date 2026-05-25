import { Router } from 'express';
import { authenticate, requirePasswordChanged } from '../middleware/auth';
import * as ctrl from '../controllers/booking.controller';

const router = Router();
router.use(authenticate, requirePasswordChanged);

router.post('/', ctrl.createBooking);
router.get('/:id', ctrl.getBookingById);
router.patch('/:id/cancel', ctrl.cancelBooking);

export default router;
