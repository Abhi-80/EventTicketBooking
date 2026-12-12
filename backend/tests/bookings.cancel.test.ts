import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/lib/prisma';
import { auth, createUser } from './helpers/auth';
import { createEvent, pastDate } from './helpers/events';
import { resetDb } from './helpers/db';

let token: string;
let eventId: string;

beforeEach(async () => {
  await resetDb();
  token = (await createUser()).token;
  eventId = (await createEvent({ seatsAvailable: 100 })).id;
});

async function bookTwo(asToken = token): Promise<string> {
  const res = await request(app).post(`/api/events/${eventId}/book`).set(auth(asToken)).send({ tickets: 2 });
  expect(res.status).toBe(201);
  return res.body.id;
}

async function seats(): Promise<number> {
  return (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;
}

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels my booking: 200, CANCELLED, cancelledAt set, seats returned', async () => {
    const bookingId = await bookTwo();
    expect(await seats()).toBe(98);

    const res = await request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELLED');
    expect(typeof res.body.cancelledAt).toBe('string');
    expect(res.body.event.id).toBe(eventId);
    expect(await seats()).toBe(100);
  });

  it("rejects cancelling someone else's booking with 403 FORBIDDEN", async () => {
    const bookingId = await bookTwo();
    const stranger = await createUser();

    const res = await request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(stranger.token));

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
    expect(await seats()).toBe(98);
  });

  it('rejects cancelling twice with 409 ALREADY_CANCELLED and does not double-return seats', async () => {
    const bookingId = await bookTwo();
    await request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(token));

    const res = await request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(token));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_CANCELLED');
    expect(await seats()).toBe(100);
  });

  it('rejects cancelling after the event started with 409 EVENT_STARTED', async () => {
    const bookingId = await bookTwo();
    await prisma.event.update({ where: { id: eventId }, data: { startsAt: pastDate(1) } });

    const res = await request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(token));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seats()).toBe(98);
  });

  it('returns 404 for an unknown booking', async () => {
    const res = await request(app).post('/api/bookings/nope/cancel').set(auth(token));

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('requires auth', async () => {
    const bookingId = await bookTwo();

    const res = await request(app).post(`/api/bookings/${bookingId}/cancel`);

    expect(res.status).toBe(401);
  });
});
