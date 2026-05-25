import { Router } from 'express';
import { authenticate, requireRole, requirePasswordChanged } from '../middleware/auth';
import * as ctrl from '../controllers/doctor.controller';

const router = Router();

// Public routes
router.get('/', ctrl.getDoctors);
router.get('/:id', ctrl.getDoctorById);
router.get('/:id/availability', ctrl.getDoctorAvailability);

// Doctor-only routes
const doctorOnly = Router();
doctorOnly.use(authenticate, requireRole('DOCTOR'), requirePasswordChanged);
doctorOnly.get('/profile', ctrl.getMyProfile);
doctorOnly.put('/profile', ctrl.updateMyProfile);
doctorOnly.get('/bookings', ctrl.getMyBookings);
doctorOnly.put('/bookings/:id', ctrl.updateBookingStatus);
doctorOnly.get('/patients', ctrl.getMyPatients);
doctorOnly.get('/patients/:patientId/history', ctrl.getPatientHistory);
doctorOnly.post('/notes', ctrl.createNote);
doctorOnly.put('/notes/:id', ctrl.updateNote);
doctorOnly.get('/prescriptions', ctrl.getMyPrescriptions);
doctorOnly.post('/prescriptions', ctrl.createPrescription);
doctorOnly.get('/earnings', ctrl.getMyEarnings);
doctorOnly.get('/availability', ctrl.getMyProfile);
doctorOnly.put('/availability', ctrl.updateAvailability);

router.use('/me', doctorOnly);

export default router;
