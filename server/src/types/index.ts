import { Request } from 'express';
import { Role } from '@prisma/client';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: unknown[];
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface TokenPayload {
  id: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
}
