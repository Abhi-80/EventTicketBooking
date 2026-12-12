import type { Event, Prisma } from '@prisma/client';
import { prisma } from '../../src/lib/prisma';

const DAY_MS = 24 * 60 * 60 * 1000;

export function futureDate(days: number): Date {
  return new Date(Date.now() + days * DAY_MS);
}

export function pastDate(days: number): Date {
  return new Date(Date.now() - days * DAY_MS);
}

let counter = 0;

/** Inserts an upcoming event with sensible defaults; override any field. */
export async function createEvent(overrides: Partial<Prisma.EventCreateInput> = {}): Promise<Event> {
  counter += 1;
  return prisma.event.create({
    data: {
      code: `EVT-${counter}-${Math.random().toString(36).slice(2, 7)}`,
      name: 'Sample',
      venue: 'Hall A',
      category: 'concert',
      startsAt: futureDate(7),
      price: 500,
      seatsAvailable: 100,
      ...overrides,
    },
  });
}
