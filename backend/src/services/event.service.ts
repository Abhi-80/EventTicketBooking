import type { Event, Prisma } from '@prisma/client';
import { AppError } from '../lib/errors';
import { prisma } from '../lib/prisma';
import type { CreateEventInput, SearchFilters, UpdateEventInput } from '../schemas/event.schema';

/** Loads an event or fails with the standard 404. */
async function getOrThrow(id: string): Promise<Event> {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw new AppError(404, 'NOT_FOUND', 'Event not found');
  return event;
}

/** Business rule: no two events may share a code (an event may keep its own). */
async function assertCodeAvailable(code: string, exceptId?: string): Promise<void> {
  const clash = await prisma.event.findUnique({ where: { code } });
  if (clash && clash.id !== exceptId) {
    throw new AppError(409, 'DUPLICATE_EVENT_CODE', `Event code "${code}" is already in use`);
  }
}

async function listUpcoming(): Promise<Event[]> {
  return search({});
}

/**
 * Upcoming events matching every filter given. SQLite's `contains` is
 * case-insensitive for ASCII text, which is what we want for name and venue.
 */
async function search(filters: SearchFilters): Promise<Event[]> {
  const where: Prisma.EventWhereInput = {
    startsAt: {
      gt: new Date(),
      ...(filters.from && { gte: maxDate(filters.from, new Date()) }),
      ...(filters.to && { lte: filters.to }),
    },
    ...(filters.q && { name: { contains: filters.q } }),
    ...(filters.venue && { venue: { contains: filters.venue } }),
    ...(filters.category && { category: filters.category }),
    ...((filters.minPrice !== undefined || filters.maxPrice !== undefined) && {
      price: { gte: filters.minPrice, lte: filters.maxPrice },
    }),
  };
  return prisma.event.findMany({ where, orderBy: { startsAt: 'asc' } });
}

function maxDate(a: Date, b: Date): Date {
  return a > b ? a : b;
}

async function create(input: CreateEventInput): Promise<Event> {
  await assertCodeAvailable(input.code);
  return prisma.event.create({ data: input });
}

async function update(id: string, input: UpdateEventInput): Promise<Event> {
  await getOrThrow(id);
  if (input.code !== undefined) await assertCodeAvailable(input.code, id);
  return prisma.event.update({ where: { id }, data: input });
}

async function remove(id: string): Promise<void> {
  await getOrThrow(id);
  await prisma.event.delete({ where: { id } });
}

/** The only admin path that changes seat counts; an atomic increment, never a read-then-write. */
async function addSeats(id: string, seats: number): Promise<Event> {
  await getOrThrow(id);
  return prisma.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } });
}

export const eventService = { getOrThrow, listUpcoming, search, create, update, remove, addSeats };
