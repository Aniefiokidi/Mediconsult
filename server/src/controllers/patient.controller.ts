import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../prisma/client';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as resp from '../utils/response';

const q = (req: Request, key: string): string | undefined => {
  const v = req.query[key];
  return typeof v === 'string' ? v : undefined;
};

const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
  allergies: z.string().optional(),
  preferredMode: z.enum(['AUDIO', 'VIDEO', 'CHAT']).optional(),
});

const reminderSchema = z.object({
  medicationName: z.string().min(1),
  refillDate: z.string(),
  notes: z.string().optional(),
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patient = await prisma.patient.findUnique({
    where: { userId: req.user!.id },
    include: { user: { select: { email: true, createdAt: true } } },
  });
  if (!patient) return resp.error(res, 'Patient not found', 404);
  return resp.success(res, patient);
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = updateProfileSchema.parse(req.body);
  const patient = await prisma.patient.update({
    where: { userId: req.user!.id },
    data,
  });
  return resp.success(res, patient, 'Profile updated');
});

export const getBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 20;
  const skip = (page - 1) * limit;

  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where: { patientId: patient.id },
      include: {
        doctor: { select: { firstName: true, lastName: true, specialty: true, avatar: true } },
        prescription: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.booking.count({ where: { patientId: patient.id } }),
  ]);

  return resp.paginate(res, bookings, total, page, limit);
});

export const getPrescriptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  const prescriptions = await prisma.prescription.findMany({
    where: { patientId: patient.id },
    include: {
      doctor: { select: { firstName: true, lastName: true, specialty: true } },
      booking: { select: { scheduledAt: true, mode: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return resp.success(res, prescriptions);
});

export const getReminders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  const reminders = await prisma.refillReminder.findMany({
    where: { patientId: patient.id },
    orderBy: { refillDate: 'asc' },
  });

  return resp.success(res, reminders);
});

export const createReminder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = reminderSchema.parse(req.body);
  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  const reminder = await prisma.refillReminder.create({
    data: {
      patientId: patient.id,
      medicationName: data.medicationName,
      refillDate: new Date(data.refillDate),
      notes: data.notes,
    },
  });

  return resp.success(res, reminder, 'Reminder created', 201);
});

export const updateReminder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const data = z.object({
    medicationName: z.string().optional(),
    refillDate: z.string().optional(),
    notes: z.string().optional(),
    isActive: z.boolean().optional(),
  }).parse(req.body);

  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  const reminder = await prisma.refillReminder.updateMany({
    where: { id, patientId: patient.id },
    data: {
      ...data,
      ...(data.refillDate && { refillDate: new Date(data.refillDate) }),
    },
  });

  if (reminder.count === 0) return resp.error(res, 'Reminder not found', 404);
  return resp.success(res, null, 'Reminder updated');
});

export const deleteReminder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
  if (!patient) return resp.error(res, 'Patient not found', 404);

  await prisma.refillReminder.deleteMany({ where: { id, patientId: patient.id } });
  return resp.success(res, null, 'Reminder deleted');
});
