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

const availabilitySchema = z.array(
  z.object({
    dayOfWeek: z.number().min(0).max(6),
    startTime: z.string(),
    endTime: z.string(),
    slotDuration: z.number().default(30),
  })
);

const noteSchema = z.object({
  bookingId: z.string(),
  content: z.string().min(1),
});

const prescriptionSchema = z.object({
  bookingId: z.string(),
  patientId: z.string(),
  medications: z.array(
    z.object({
      name: z.string(),
      dosage: z.string(),
      frequency: z.string(),
      duration: z.string(),
      notes: z.string().optional(),
    })
  ),
  instructions: z.string().optional(),
});

export const getDoctors = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 20;
  const skip = (page - 1) * limit;
  const specialty = q(req, 'specialty');
  const search = q(req, 'search');

  const where: Record<string, unknown> = { isActive: true, isVerified: true };
  if (specialty) where.specialty = specialty;
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [doctors, total] = await Promise.all([
    prisma.doctor.findMany({
      where,
      select: {
        id: true, firstName: true, lastName: true, specialty: true,
        bio: true, avatar: true, consultationFee: true, rating: true,
        totalConsultations: true, isVerified: true,
        availability: { select: { dayOfWeek: true, startTime: true, endTime: true, slotDuration: true } },
      },
      skip,
      take: limit,
    }),
    prisma.doctor.count({ where }),
  ]);

  return resp.paginate(res, doctors, total, page, limit);
});

export const getDoctorById = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id: req.params.id as string },
    select: {
      id: true, firstName: true, lastName: true, specialty: true,
      bio: true, avatar: true, consultationFee: true, rating: true,
      totalConsultations: true, isVerified: true,
      availability: true,
    },
  });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);
  return resp.success(res, doctor);
});

export const getDoctorAvailability = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const date = q(req, 'date');

  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: { availability: true },
  });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  if (!date) return resp.success(res, doctor.availability);

  const targetDate = new Date(date);
  const dayOfWeek = targetDate.getDay();
  const avail = doctor.availability.find((a) => a.dayOfWeek === dayOfWeek);

  if (!avail) return resp.success(res, { slots: [] });

  const existingBookings = await prisma.booking.findMany({
    where: {
      doctorId: id,
      scheduledAt: {
        gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
        lt: new Date(new Date(date).setHours(23, 59, 59, 999)),
      },
      status: { in: ['PENDING', 'ACCEPTED'] },
    },
    select: { scheduledAt: true },
  });

  const bookedTimes = new Set(existingBookings.map((b) => b.scheduledAt.toISOString()));
  const slots: string[] = [];
  const [startH, startM] = avail.startTime.split(':').map(Number);
  const [endH, endM] = avail.endTime.split(':').map(Number);

  let current = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (current < end) {
    const h = Math.floor(current / 60).toString().padStart(2, '0');
    const m = (current % 60).toString().padStart(2, '0');
    const slotDate = new Date(date);
    slotDate.setHours(Number(h), Number(m), 0, 0);
    if (!bookedTimes.has(slotDate.toISOString())) {
      slots.push(`${h}:${m}`);
    }
    current += avail.slotDuration;
  }

  return resp.success(res, { slots, slotDuration: avail.slotDuration });
});

export const getMyProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doctor = await prisma.doctor.findUnique({
    where: { userId: req.user!.id },
    include: { user: { select: { email: true } }, availability: true },
  });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);
  return resp.success(res, doctor);
});

export const updateMyProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    bio: z.string().optional(),
    specialty: z.string().optional(),
    consultationFee: z.number().optional(),
  }).parse(req.body);

  const doctor = await prisma.doctor.update({
    where: { userId: req.user!.id },
    data,
  });
  return resp.success(res, doctor, 'Profile updated');
});

export const getMyBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 20;
  const skip = (page - 1) * limit;
  const status = q(req, 'status');

  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const where: Record<string, unknown> = { doctorId: doctor.id };
  if (status) where.status = status;

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        patient: { select: { firstName: true, lastName: true, avatar: true, phone: true } },
        prescription: true,
        notes: true,
      },
      orderBy: { scheduledAt: 'asc' },
      skip,
      take: limit,
    }),
    prisma.booking.count({ where }),
  ]);

  return resp.paginate(res, bookings, total, page, limit);
});

export const updateBookingStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const { status } = z.object({ status: z.enum(['ACCEPTED', 'REJECTED']) }).parse(req.body);

  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const booking = await prisma.booking.findFirst({ where: { id, doctorId: doctor.id } });
  if (!booking) return resp.error(res, 'Booking not found', 404);

  const updated = await prisma.booking.update({ where: { id }, data: { status } });
  return resp.success(res, updated, `Booking ${status.toLowerCase()}`);
});

export const getMyPatients = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const patients = await prisma.booking.findMany({
    where: { doctorId: doctor.id, status: 'COMPLETED' },
    select: {
      patient: {
        select: {
          id: true, firstName: true, lastName: true, avatar: true,
          phone: true, gender: true, dateOfBirth: true,
        },
      },
    },
    distinct: ['patientId'],
  });

  const uniquePatients = patients.map((b) => b.patient);
  return resp.success(res, uniquePatients);
});

export const getPatientHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const patientId = req.params.patientId as string;
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const [bookings, prescriptions, notes] = await Promise.all([
    prisma.booking.findMany({
      where: { doctorId: doctor.id, patientId },
      orderBy: { scheduledAt: 'desc' },
    }),
    prisma.prescription.findMany({
      where: { doctorId: doctor.id, patientId },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.consultationNote.findMany({
      where: { doctorId: doctor.id, booking: { patientId } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return resp.success(res, { bookings, prescriptions, notes });
});

export const createNote = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = noteSchema.parse(req.body);
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const existingNote = await prisma.consultationNote.findFirst({
    where: { bookingId: data.bookingId, doctorId: doctor.id },
  });

  const note = existingNote
    ? await prisma.consultationNote.update({ where: { id: existingNote.id }, data: { content: data.content } })
    : await prisma.consultationNote.create({ data: { bookingId: data.bookingId, doctorId: doctor.id, content: data.content } });

  return resp.success(res, note, 'Note saved', 201);
});

export const updateNote = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const { content } = z.object({ content: z.string().min(1) }).parse(req.body);
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const note = await prisma.consultationNote.updateMany({
    where: { id, doctorId: doctor.id },
    data: { content },
  });
  if (note.count === 0) return resp.error(res, 'Note not found', 404);
  return resp.success(res, null, 'Note updated');
});

export const getMyPrescriptions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const prescriptions = await prisma.prescription.findMany({
    where: { doctorId: doctor.id },
    include: {
      patient: { select: { firstName: true, lastName: true } },
      booking: { select: { scheduledAt: true, mode: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return resp.success(res, prescriptions);
});

export const createPrescription = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = prescriptionSchema.parse(req.body);
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const prescription = await prisma.prescription.create({
    data: {
      bookingId: data.bookingId,
      patientId: data.patientId,
      doctorId: doctor.id,
      medications: data.medications,
      instructions: data.instructions,
    },
  });

  await prisma.booking.update({ where: { id: data.bookingId }, data: { status: 'COMPLETED' } });
  await prisma.doctor.update({ where: { id: doctor.id }, data: { totalConsultations: { increment: 1 } } });

  return resp.success(res, prescription, 'Prescription created', 201);
});

export const getMyEarnings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [allTime, thisMonth, thisWeek, recent] = await Promise.all([
    prisma.earning.aggregate({ where: { doctorId: doctor.id }, _sum: { netAmount: true } }),
    prisma.earning.aggregate({ where: { doctorId: doctor.id, createdAt: { gte: monthStart } }, _sum: { netAmount: true } }),
    prisma.earning.aggregate({ where: { doctorId: doctor.id, createdAt: { gte: weekAgo } }, _sum: { netAmount: true } }),
    prisma.earning.findMany({
      where: { doctorId: doctor.id },
      include: { booking: { include: { patient: { select: { firstName: true, lastName: true } } } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  ]);

  return resp.success(res, {
    summary: {
      allTime: allTime._sum.netAmount || 0,
      thisMonth: thisMonth._sum.netAmount || 0,
      thisWeek: thisWeek._sum.netAmount || 0,
    },
    earnings: recent,
  });
});

export const updateAvailability = asyncHandler(async (req: AuthRequest, res: Response) => {
  const slots = availabilitySchema.parse(req.body);
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);

  await prisma.availability.deleteMany({ where: { doctorId: doctor.id } });
  await prisma.availability.createMany({
    data: slots.map((s) => ({ ...s, doctorId: doctor.id })),
  });

  return resp.success(res, null, 'Availability updated');
});
