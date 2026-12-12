import type { Event } from '../../lib/types';
import { summarise } from './adminStats';

const event = (seatsAvailable: number): Event => ({
  id: `e${seatsAvailable}`,
  code: `EVT-${seatsAvailable}`,
  name: 'Sample',
  venue: 'Hall A',
  category: 'concert',
  startsAt: '2026-12-20T19:00:00.000Z',
  price: 500,
  seatsAvailable,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
});

describe('summarise', () => {
  it('counts upcoming events, sums seats and counts sold-out events', () => {
    expect(summarise([event(10), event(0), event(25)])).toEqual({ upcoming: 3, seats: 35, soldOut: 1 });
  });

  it('is all zeros for no events', () => {
    expect(summarise([])).toEqual({ upcoming: 0, seats: 0, soldOut: 0 });
  });
});
