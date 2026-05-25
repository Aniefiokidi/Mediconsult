import { Request, Response } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import prisma from '../prisma/client';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import * as resp from '../utils/response';
import { sendDoctorCredentials } from '../utils/email';

const q = (req: Request, key: string): string | undefined => {
  const v = req.query[key];
  return typeof v === 'string' ? v : undefined;
};

const createDoctorSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  specialty: z.string().min(1),
  licenseNumber: z.string().min(1),
  phone: z.string().min(1),
  consultationFee: z.number().positive(),
});

const generateTempPassword = (): string => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  let pwd = '';
  for (let i = 0; i < 10; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
  return pwd;
};

export const getStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today.getTime() + 86400000);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const [totalDoctors, totalPatients, bookingsToday, revenueToday, monthlyRevenue,
    recentDoctors, recentPatients, recentBookings] = await Promise.all([
    prisma.doctor.count(),
    prisma.patient.count(),
    prisma.booking.count({ where: { createdAt: { gte: today, lt: tomorrow } } }),
    prisma.earning.aggregate({ where: { createdAt: { gte: today, lt: tomorrow } }, _sum: { amount: true } }),
    prisma.earning.aggregate({ where: { createdAt: { gte: monthStart } }, _sum: { amount: true } }),
    prisma.doctor.findMany({ orderBy: { user: { createdAt: 'desc' } }, take: 5, include: { user: { select: { createdAt: true, email: true } } } }),
    prisma.patient.findMany({ orderBy: { user: { createdAt: 'desc' } }, take: 5, include: { user: { select: { createdAt: true, email: true } } } }),
    prisma.booking.findMany({ orderBy: { createdAt: 'desc' }, take: 10, include: { patient: { select: { firstName: true, lastName: true } }, doctor: { select: { firstName: true, lastName: true } } } }),
  ]);

  return resp.success(res, {
    totalDoctors, totalPatients, bookingsToday,
    revenueToday: revenueToday._sum.amount || 0,
    monthlyRevenue: monthlyRevenue._sum.amount || 0,
    recentDoctors, recentPatients, recentBookings,
  });
});

export const getDoctors = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 20;
  const skip = (page - 1) * limit;
  const search = q(req, 'search');
  const specialty = q(req, 'specialty');
  const isVerified = q(req, 'isVerified');

  const where: Record<string, unknown> = {};
  if (specialty) where.specialty = specialty;
  if (isVerified !== undefined) where.isVerified = isVerified === 'true';
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [doctors, total] = await Promise.all([
    prisma.doctor.findMany({
      where,
      include: { user: { select: { email: true, isActive: true, createdAt: true } } },
      skip,
      take: limit,
      orderBy: { user: { createdAt: 'desc' } },
    }),
    prisma.doctor.count({ where }),
  ]);

  return resp.paginate(res, doctors, total, page, limit);
});

export const createDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = createDoctorSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return resp.error(res, 'Email already registered', 409);

  const tempPassword = generateTempPassword();
  const hashed = await bcrypt.hash(tempPassword, 12);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashed,
      role: 'DOCTOR',
      mustChangePassword: true,
      doctor: {
        create: {
          firstName: data.firstName,
          lastName: data.lastName,
          specialty: data.specialty,
          licenseNumber: data.licenseNumber,
          phone: data.phone,
          consultationFee: data.consultationFee,
        },
      },
    },
    include: { doctor: true },
  });

  try {
    await sendDoctorCredentials(data.email, data.firstName, tempPassword);
  } catch (e) {
    console.error('Email send failed:', e);
  }

  return resp.success(res, { id: user.id, email: user.email, doctor: user.doctor }, 'Doctor account created', 201);
});

export const updateDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const data = z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    specialty: z.string().optional(),
    consultationFee: z.number().optional(),
    phone: z.string().optional(),
    bio: z.string().optional(),
  }).parse(req.body);

  const doctor = await prisma.doctor.update({ where: { id }, data });
  return resp.success(res, doctor, 'Doctor updated');
});

export const verifyDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const doctor = await prisma.doctor.update({ where: { id }, data: { isVerified: true } });
  return resp.success(res, doctor, 'Doctor verified');
});

export const suspendDoctor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const { suspend } = z.object({ suspend: z.boolean() }).parse(req.body);
  const doctor = await prisma.doctor.findUnique({ where: { id }, select: { userId: true } });
  if (!doctor) return resp.error(res, 'Doctor not found', 404);
  await prisma.doctor.update({ where: { id }, data: { isActive: !suspend } });
  await prisma.user.update({ where: { id: doctor.userId }, data: { isActive: !suspend } });
  return resp.success(res, null, suspend ? 'Doctor suspended' : 'Doctor reactivated');
});

export const getPatients = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 20;
  const skip = (page - 1) * limit;
  const search = q(req, 'search');

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      include: {
        user: { select: { email: true, isActive: true, createdAt: true } },
        subscription: { include: { plan: true } },
        _count: { select: { bookings: true } },
      },
      skip,
      take: limit,
      orderBy: { user: { createdAt: 'desc' } },
    }),
    prisma.patient.count({ where }),
  ]);

  return resp.paginate(res, patients, total, page, limit);
});

export const suspendPatient = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const { suspend } = z.object({ suspend: z.boolean() }).parse(req.body);
  const patient = await prisma.patient.findUnique({ where: { id }, select: { userId: true } });
  if (!patient) return resp.error(res, 'Patient not found', 404);
  await prisma.user.update({ where: { id: patient.userId }, data: { isActive: !suspend } });
  return resp.success(res, null, suspend ? 'Patient suspended' : 'Patient reactivated');
});

export const getBookings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 20;
  const skip = (page - 1) * limit;
  const status = q(req, 'status');
  const doctorId = q(req, 'doctorId');
  const startDate = q(req, 'startDate');
  const endDate = q(req, 'endDate');

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (doctorId) where.doctorId = doctorId;
  if (startDate || endDate) {
    where.createdAt = {
      ...(startDate && { gte: new Date(startDate) }),
      ...(endDate && { lte: new Date(endDate) }),
    };
  }

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        patient: { select: { firstName: true, lastName: true, user: { select: { email: true } } } },
        doctor: { select: { firstName: true, lastName: true } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.booking.count({ where }),
  ]);

  return resp.paginate(res, bookings, total, page, limit);
});

export const refundBooking = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  await prisma.booking.update({
    where: { id },
    data: { paymentStatus: 'REFUNDED', status: 'CANCELLED' },
  });
  return resp.success(res, null, 'Booking refunded');
});

export const getProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const products = await prisma.product.findMany({ orderBy: { name: 'asc' } });
  return resp.success(res, products);
});

export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = z.object({
    name: z.string().min(1),
    description: z.string(),
    price: z.number().positive(),
    stock: z.number().int().min(0),
    category: z.string(),
    images: z.array(z.string()).default([]),
  }).parse(req.body);

  const product = await prisma.product.create({ data });
  return resp.success(res, product, 'Product created', 201);
});

export const updateProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const data = z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    price: z.number().optional(),
    stock: z.number().optional(),
    category: z.string().optional(),
    isActive: z.boolean().optional(),
  }).parse(req.body);

  const product = await prisma.product.update({ where: { id }, data });
  return resp.success(res, product, 'Product updated');
});

export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  await prisma.product.update({ where: { id: req.params.id as string }, data: { isActive: false } });
  return resp.success(res, null, 'Product deleted');
});

export const getOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 20;
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      include: { patient: { select: { firstName: true, lastName: true } }, items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.order.count(),
  ]);

  return resp.paginate(res, orders, total, page, limit);
});

export const updateOrderStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const { status } = z.object({ status: z.string() }).parse(req.body);
  const order = await prisma.order.update({ where: { id }, data: { status } });
  return resp.success(res, order, 'Order updated');
});

export const getSubscriptionPlans = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const plans = await prisma.subscriptionPlan.findMany({ where: { isActive: true } });
  return resp.success(res, plans);
});

export const createSubscriptionPlan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = z.object({
    name: z.string(),
    price: z.number(),
    interval: z.string(),
    features: z.array(z.string()),
    stripePriceId: z.string().default(''),
  }).parse(req.body);

  const plan = await prisma.subscriptionPlan.create({ data });
  return resp.success(res, plan, 'Plan created', 201);
});

export const updateSubscriptionPlan = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const data = z.object({
    name: z.string().optional(),
    price: z.number().optional(),
    features: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
  }).parse(req.body);

  const plan = await prisma.subscriptionPlan.update({ where: { id }, data });
  return resp.success(res, plan, 'Plan updated');
});

export const getArticles = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Number(q(req, 'page')) || 1;
  const limit = Number(q(req, 'limit')) || 20;
  const skip = (page - 1) * limit;
  const status = q(req, 'status');

  const where: Record<string, unknown> = {};
  if (status) where.status = status;

  const [articles, total] = await Promise.all([
    prisma.healthArticle.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.healthArticle.count({ where }),
  ]);

  return resp.paginate(res, articles, total, page, limit);
});

export const publishArticle = asyncHandler(async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  const { publish } = z.object({ publish: z.boolean() }).parse(req.body);
  await prisma.healthArticle.update({
    where: { id },
    data: { isPublished: publish, status: publish ? 'published' : 'rejected' },
  });
  return resp.success(res, null, publish ? 'Article published' : 'Article rejected');
});

export const getEarnings = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [total, thisMonth, byDoctor] = await Promise.all([
    prisma.earning.aggregate({ _sum: { amount: true, platformFee: true, netAmount: true } }),
    prisma.earning.aggregate({ where: { createdAt: { gte: monthStart } }, _sum: { amount: true, platformFee: true } }),
    prisma.earning.groupBy({
      by: ['doctorId'],
      _sum: { amount: true, netAmount: true, platformFee: true },
      _count: { id: true },
    }),
  ]);

  const doctorIds = byDoctor.map((e) => e.doctorId);
  const doctors = await prisma.doctor.findMany({
    where: { id: { in: doctorIds } },
    select: { id: true, firstName: true, lastName: true, specialty: true },
  });

  const doctorMap = Object.fromEntries(doctors.map((d) => [d.id, d]));

  return resp.success(res, {
    total: total._sum,
    thisMonth: thisMonth._sum,
    byDoctor: byDoctor.map((e) => ({ ...e, doctor: doctorMap[e.doctorId] })),
  });
});
