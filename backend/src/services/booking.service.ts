import type { Prisma } from '@prisma/client';
import { AppError } from '../lib/errors';
import { prisma } from '../lib/prisma';
import { eventService } from './event.service';

/** A booking together with the event it is for, which is what clients display. */
export type BookingWithEvent = Prisma.BookingGetPayload<{ include: { event: true } }>;

/** Total charged, using the ticket price at the time of booking, rounded to paise. */
function totalFor(price: number, tickets: number): number {
  return Math.round(price * tickets * 100) / 100;
}

/**
 * Books tickets. The seat check and the seat decrement are one conditional
 * UPDATE (`WHERE seatsAvailable >= tickets`), so two requests racing for the
 * last seat cannot both pass a stale check; whichever loses affects 0 rows
 * and is rejected. The booking row is written in the same transaction.
 */
async function book(userId: string, eventId: string, tickets: number): Promise<BookingWithEvent> {
  const event = await eventService.getOrThrow(eventId);

  if (event.startsAt <= new Date()) {
    throw new AppError(409, 'EVENT_STARTED', 'This event has already started');
  }

  return prisma.$transaction(async (tx) => {
    const { count } = await tx.event.updateMany({
      where: { id: eventId, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
    });
    if (count === 0) {
      const fresh = await tx.event.findUniqueOrThrow({ where: { id: eventId } });
      throw new AppError(409, 'NOT_ENOUGH_SEATS', `Only ${fresh.seatsAvailable} seat(s) left`);
    }
    return tx.booking.create({
      data: { userId, eventId, tickets, totalPrice: totalFor(event.price, tickets) },
      include: { event: true },
    });
  });
}

/**
 * Cancels a booking the caller owns, before the event starts, once.
 * Marking the booking and returning its seats happen in one transaction so
 * a failure can never leave seats returned without the booking cancelled.
 */
async function cancel(userId: string, bookingId: string): Promise<BookingWithEvent> {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { event: true } });

  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Booking not found');
  if (booking.userId !== userId) {
    throw new AppError(403, 'FORBIDDEN', 'You can only cancel your own bookings');
  }
  if (booking.status === 'CANCELLED') {
    throw new AppError(409, 'ALREADY_CANCELLED', 'This booking is already cancelled');
  }
  if (booking.event.startsAt <= new Date()) {
    throw new AppError(409, 'EVENT_STARTED', 'This event has already started');
  }

  // Seats first, so the booking returned below already includes the updated event.
  const [, cancelled] = await prisma.$transaction([
    prisma.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    }),
    prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
      include: { event: true },
    }),
  ]);
  return cancelled;
}

async function listMine(userId: string): Promise<BookingWithEvent[]> {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' },
  });
}

export const bookingService = { book, cancel, listMine };
