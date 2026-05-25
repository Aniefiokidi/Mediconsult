import { Router } from 'express';
import { authenticate, requireRole, requirePasswordChanged } from '../middleware/auth';
import * as ctrl from '../controllers/patient.controller';

const router = Router();
router.use(authenticate, requireRole('PATIENT'), requirePasswordChanged);

router.get('/profile', ctrl.getProfile);
router.put('/profile', ctrl.updateProfile);
router.get('/bookings', ctrl.getBookings);
router.get('/prescriptions', ctrl.getPrescriptions);
router.get('/reminders', ctrl.getReminders);
router.post('/reminders', ctrl.createReminder);
router.put('/reminders/:id', ctrl.updateReminder);
router.delete('/reminders/:id', ctrl.deleteReminder);

export default router;
