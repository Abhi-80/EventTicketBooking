import { PrismaClient } from '@prisma/client';

/** Single shared database client for the whole process. */
export const prisma = new PrismaClient();
