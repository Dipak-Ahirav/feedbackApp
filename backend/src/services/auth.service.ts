import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import User, { UserDocument } from '../models/user.model';
import { HttpError } from '../utils/httpError';

const SALT_ROUNDS = 10;
const TOKEN_EXPIRES_IN = '7d';

export const createUser = async (input: { name: string; email: string; password: string }) => {
  const existing = await User.findOne({ email: input.email }).exec();
  if (existing) {
    throw new HttpError(409, 'Email already in use');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return user;
};

const issueToken = (payload: { userId: string; role: 'user' | 'admin' }) => {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: TOKEN_EXPIRES_IN });
};

const login = async (email: string, password: string) => {
  const user = await User.findOne({ email }).exec();
  if (!user) {
    throw new HttpError(401, 'Invalid credentials');
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw new HttpError(401, 'Invalid credentials');
  }

  const token = issueToken({ userId: user.id, role: user.role });
  return { user, token };
};

export const authenticateUser = {
  login,
  issueToken,
};

export const getUserById = async (id: string): Promise<UserDocument> => {
  const user = await User.findById(id).exec();
  if (!user) {
    throw new HttpError(404, 'User not found');
  }
  return user;
};

export const toSafeUser = (user: UserDocument) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});