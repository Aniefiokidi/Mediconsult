import { Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma/client';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as resp from '../utils/response';

const createBookingSchema = z.object({
  doctorId: z.string(),
  scheduledAt: z.string(),
  mode: z.enum(['AUDIO', 'VIDEO', 'CHAT']),
  reason: z.string().optional(),
});

export const createBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = createBookingSchema.parse(req.body);
  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  const doctor = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const booking = await prisma.booking.create({
    data: {
      patientId: patient.id,
      doctorId: doctor.id,
      scheduledAt: new Date(data.scheduledAt),
      mode: data.mode,
      reason: data.reason,
      amount: doctor.consultationFee,
    },
    include: {
      doctor: { select: { firstName: true, lastName: true, specialty: true } },
    },
  });

  return resp.success(res, booking, 'Booking created', 201);
});

export const getBookingById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id as string },
    include: {
      doctor: { select: { firstName: true, lastName: true, specialty: true, avatar: true } },
      patient: { select: { firstName: true, lastName: true, avatar: true } },
      prescription: true,
      notes: true,
    },
  });
  if (!booking) return resp.error(res, 'Booking not found', 404);
  return resp.success(res, booking);
});

export const cancelBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  const booking = await prisma.booking.findFirst({
    where: { id: req.params.id as string, patientId: patient?.id },
  });

  if (!booking) return resp.error(res, 'Booking not found', 404);
  if (booking.status !== 'PENDING') return resp.error(res, 'Only pending bookings can be cancelled', 400);

  await prisma.booking.update({ where: { id: booking.id }, data: { status: 'CANCELLED' } });
  return resp.success(res, null, 'Booking cancelled');
});
