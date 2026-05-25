import { Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { AuthRequest } from '../types';
import { Role } from '@prisma/client';
import * as resp from '../utils/response';

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const token =
      req.cookies?.accessToken ||
      (req.headers.authorization?.startsWith('Bearer ') &&
        req.headers.authorization.split(' ')[1]);

    if (!token) {
      resp.error(res, 'Authentication required', 401);
      return;
    }

    const payload = verifyAccessToken(token as string);
    req.user = payload;
    next();
  } catch {
    resp.error(res, 'Invalid or expired token', 401);
  }
};

export const requireRole = (...roles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      resp.error(res, 'Authentication required', 401);
      return;
    }
    if (!roles.includes(req.user.role)) {
      resp.error(res, 'Insufficient permissions', 403);
      return;
    }
    next();
  };
};

export const requirePasswordChanged = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.mustChangePassword) {
    resp.error(res, 'Password change required', 403);
    return;
  }
  next();
};
