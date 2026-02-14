import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { HttpError } from '../utils/httpError';
import { Request, Response, NextFunction } from 'express';

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new HttpError(401, 'Unauthorized'));
  }

  const token = header.substring('Bearer '.length);
  try {
    const payload = jwt.verify(token, env.jwtSecret) as { userId: string; role: 'user' | 'admin' };
    req.user = { id: payload.userId, role: payload.role };
    return next();
  } catch {
    return next(new HttpError(401, 'Unauthorized'));
  }
};

export const optionalAuth = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next();
  }

  const token = header.substring('Bearer '.length);
  try {
    const payload = jwt.verify(token, env.jwtSecret) as { userId: string; role: 'user' | 'admin' };
    req.user = { id: payload.userId, role: payload.role };
  } catch {
    // ignore invalid token for optional auth
  }

  return next();
};

export const requireRole = (role: 'admin') => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new HttpError(401, 'Unauthorized'));
    }
    if (req.user.role !== role) {
      return next(new HttpError(403, 'Forbidden'));
    }
    return next();
  };
};