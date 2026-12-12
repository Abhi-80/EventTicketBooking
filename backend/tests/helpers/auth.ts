import bcrypt from 'bcryptjs';
import type { User } from '@prisma/client';
import { prisma } from '../../src/lib/prisma';
import { signToken } from '../../src/lib/jwt';

export const TEST_PASSWORD = 'Password1!';

let counter = 0;

/**
 * Inserts a user straight into the database (bypassing the API) and returns
 * a signed token for it, so tests for protected routes need no login dance.
 */
export async function createUser(
  role: 'USER' | 'ADMIN' = 'USER',
  overrides: Partial<Pick<User, 'name' | 'email'>> = {},
): Promise<{ user: User; token: string }> {
  counter += 1;
  const user = await prisma.user.create({
    data: {
      name: overrides.name ?? `Test ${role} ${counter}`,
      email: overrides.email ?? `${role.toLowerCase()}${counter}@example.com`,
      passwordHash: await bcrypt.hash(TEST_PASSWORD, 4),
      role,
    },
  });
  return { user, token: signToken(user) };
}

/** Builds the Authorization header for Supertest's `.set(...)`. */
export function auth(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}
