import { HttpError } from '../utils/httpError';

const isEmail = (value: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

export const registerValidator = (body: unknown) => {
  if (!body || typeof body !== 'object') {
    throw new HttpError(400, 'Invalid request body');
  }

  const { name, email, password } = body as Record<string, unknown>;

  if (typeof name !== 'string' || name.trim().length < 2) {
    throw new HttpError(400, 'Name is required');
  }
  if (typeof email !== 'string' || !isEmail(email)) {
    throw new HttpError(400, 'Valid email is required');
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new HttpError(400, 'Password must be at least 6 characters');
  }

  return { name: name.trim(), email: email.toLowerCase(), password };
};

export const loginValidator = (body: unknown) => {
  if (!body || typeof body !== 'object') {
    throw new HttpError(400, 'Invalid request body');
  }

  const { email, password } = body as Record<string, unknown>;

  if (typeof email !== 'string' || !isEmail(email)) {
    throw new HttpError(400, 'Valid email is required');
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new HttpError(400, 'Password must be at least 6 characters');
  }

  return { email: email.toLowerCase(), password };
};