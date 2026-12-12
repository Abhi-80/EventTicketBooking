import type { Event } from '../../lib/types';

export interface AdminStats {
  upcoming: number;
  seats: number;
  soldOut: number;
}

/** The admin page's headline numbers, derived from the upcoming events list. */
export function summarise(events: Event[]): AdminStats {
  return {
    upcoming: events.length,
    seats: events.reduce((sum, e) => sum + e.seatsAvailable, 0),
    soldOut: events.filter((e) => e.seatsAvailable === 0).length,
  };
}
