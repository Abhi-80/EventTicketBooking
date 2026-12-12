import type { Event } from './types';
import { hasStarted, isSoldOut } from './eventStatus';

const base: Event = {
  id: 'e1',
  code: 'EVT-1',
  name: 'Sample',
  venue: 'Hall A',
  category: 'concert',
  startsAt: '2026-12-20T19:00:00.000Z',
  price: 500,
  seatsAvailable: 10,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('hasStarted', () => {
  const now = new Date('2026-12-20T19:00:00.000Z');

  it('is true when now equals startsAt', () => {
    expect(hasStarted(base, now)).toBe(true);
  });

  it('is true after startsAt', () => {
    expect(hasStarted(base, new Date('2026-12-21T00:00:00.000Z'))).toBe(true);
  });

  it('is false before startsAt', () => {
    expect(hasStarted(base, new Date('2026-12-20T18:59:00.000Z'))).toBe(false);
  });
});

describe('isSoldOut', () => {
  it('is true when seatsAvailable is 0', () => {
    expect(isSoldOut({ ...base, seatsAvailable: 0 })).toBe(true);
  });

  it('is false when seats remain', () => {
    expect(isSoldOut(base)).toBe(false);
  });
});
