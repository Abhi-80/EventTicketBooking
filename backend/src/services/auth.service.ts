import bcrypt from 'bcryptjs';
import type { User } from '@prisma/client';
import { AppError } from '../lib/errors';
import { signToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';

const BCRYPT_COST = 10;

/** The part of a user that is safe to send to clients. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

export function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

function toAuthResult(user: User): AuthResult {
  return { token: signToken(user), user: toPublicUser(user) };
}

/** Creates a regular user. Admins are never created here (see prisma/seed.ts). */
async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
  }

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: await bcrypt.hash(input.password, BCRYPT_COST),
      role: 'USER',
    },
  });
  return toAuthResult(user);
}

/** Same error for unknown email and wrong password so accounts cannot be enumerated. */
async function login(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
  if (!user || !passwordMatches) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }
  return toAuthResult(user);
}

export const authService = { register, login };
