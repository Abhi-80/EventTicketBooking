import type { Event } from './types';

/** True once the event's start time has been reached. Booking and cancelling both close then. */
export function hasStarted(event: Event, now: Date = new Date()): boolean {
  return new Date(event.startsAt) <= now;
}

export function isSoldOut(event: Event): boolean {
  return event.seatsAvailable === 0;
}
