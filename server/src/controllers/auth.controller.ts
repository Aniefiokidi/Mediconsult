import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../prisma/client';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import * as resp from '../utils/response';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../types';

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  // SameSite=None required for cross-domain cookies (Vercel frontend → Railway backend)
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
};

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dateOfBirth: z.string(),
  gender: z.string(),
  phone: z.string(),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
  allergies: z.string().optional(),
  preferredMode: z.enum(['AUDIO', 'VIDEO', 'CHAT']).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return resp.error(res, 'Email already registered', 409);

  const hashed = await bcrypt.hash(data.password, 12);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashed,
      role: 'PATIENT',
      patient: {
        create: {
          firstName: data.firstName,
          lastName: data.lastName,
          dateOfBirth: new Date(data.dateOfBirth),
          gender: data.gender,
          phone: data.phone,
          address: data.address,
          bloodGroup: data.bloodGroup,
          allergies: data.allergies,
          preferredMode: data.preferredMode ?? 'CHAT',
        },
      },
    },
    include: { patient: true },
  });

  const payload = { id: user.id, email: user.email, role: user.role, mustChangePassword: false };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  res.cookie('accessToken', accessToken, { ...COOKIE_OPTS, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { ...COOKIE_OPTS, maxAge: 7 * 24 * 60 * 60 * 1000 });

  return resp.success(res, { user: { id: user.id, email: user.email, role: user.role, patient: user.patient } }, 'Registration successful', 201);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({
    where: { email },
    include: { patient: true, doctor: true, admin: true },
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return resp.error(res, 'Invalid email or password', 401);
  }

  if (!user.isActive) return resp.error(res, 'Account suspended', 403);

  const payload = { id: user.id, email: user.email, role: user.role, mustChangePassword: user.mustChangePassword };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  res.cookie('accessToken', accessToken, { ...COOKIE_OPTS, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { ...COOKIE_OPTS, maxAge: 7 * 24 * 60 * 60 * 1000 });

  const profile = user.patient || user.doctor || user.admin;
  return resp.success(res, {
    user: { id: user.id, email: user.email, role: user.role, mustChangePassword: user.mustChangePassword },
    profile,
  }, 'Login successful');
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('accessToken', COOKIE_OPTS);
  res.clearCookie('refreshToken', COOKIE_OPTS);
  return resp.success(res, null, 'Logged out successfully');
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken;
  if (!token) return resp.error(res, 'Refresh token required', 401);

  const payload = verifyRefreshToken(token);
  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user || !user.isActive) return resp.error(res, 'Invalid token', 401);

  const newPayload = { id: user.id, email: user.email, role: user.role, mustChangePassword: user.mustChangePassword };
  const accessToken = signAccessToken(newPayload);

  res.cookie('accessToken', accessToken, { ...COOKIE_OPTS, maxAge: 15 * 60 * 1000 });
  return resp.success(res, { accessToken }, 'Token refreshed');
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) return resp.error(res, 'User not found', 404);

  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return resp.error(res, 'Current password is incorrect', 400);
  }

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, mustChangePassword: false },
  });

  return resp.success(res, null, 'Password changed successfully');
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  // In production, generate reset token and send email
  const { email } = z.object({ email: z.string().email() }).parse(req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  // Always return success to prevent email enumeration
  return resp.success(res, null, 'If this email exists, a reset link has been sent');
});
