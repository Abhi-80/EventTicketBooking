import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/lib/prisma';
import { auth, createUser } from './helpers/auth';
import { createEvent } from './helpers/events';
import { resetDb } from './helpers/db';

beforeEach(resetDb);

describe('booking under concurrent requests', () => {
  it('only one of five simultaneous bookings for the last seat succeeds', async () => {
    const event = await createEvent({ seatsAvailable: 1 });
    const users = await Promise.all([1, 2, 3, 4, 5].map(() => createUser()));

    const results = await Promise.all(
      users.map((u) => request(app).post(`/api/events/${event.id}/book`).set(auth(u.token)).send({ tickets: 1 })),
    );

    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(4);

    const fresh = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(fresh.seatsAvailable).toBe(0);
    expect(await prisma.booking.count({ where: { eventId: event.id } })).toBe(1);
  });
});
