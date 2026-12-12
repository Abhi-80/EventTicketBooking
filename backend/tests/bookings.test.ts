import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/lib/prisma';
import { auth, createUser } from './helpers/auth';
import { createEvent, pastDate } from './helpers/events';
import { resetDb } from './helpers/db';

let token: string;
let userId: string;

beforeEach(async () => {
  await resetDb();
  const created = await createUser();
  token = created.token;
  userId = created.user.id;
});

async function seatsOf(eventId: string): Promise<number> {
  const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
  return event.seatsAvailable;
}

describe('POST /api/events/:id/book', () => {
  it('books tickets: 201, CONFIRMED, totalPrice = price x tickets, seats reduced', async () => {
    const event = await createEvent({ price: 500, seatsAvailable: 100 });

    const res = await request(app).post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ userId, eventId: event.id, tickets: 2, totalPrice: 1000, status: 'CONFIRMED' });
    expect(typeof res.body.bookedAt).toBe('string');
    expect(res.body.event.id).toBe(event.id);
    expect(await seatsOf(event.id)).toBe(98);
  });

  it('rejects tickets 0 with 400 and leaves seats unchanged', async () => {
    const event = await createEvent({ seatsAvailable: 100 });

    const res = await request(app).post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 0 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(await seatsOf(event.id)).toBe(100);
  });

  it('rejects tickets 1.5 with 400', async () => {
    const event = await createEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 1.5 });

    expect(res.status).toBe(400);
  });

  it('rejects a string "2" with 400', async () => {
    const event = await createEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: '2' });

    expect(res.status).toBe(400);
  });

  it('rejects a missing body with 400', async () => {
    const event = await createEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(auth(token));

    expect(res.status).toBe(400);
  });

  it('rejects more tickets than seats with 409 NOT_ENOUGH_SEATS, seats unchanged', async () => {
    const event = await createEvent({ seatsAvailable: 3 });

    const res = await request(app).post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 4 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
    expect(await seatsOf(event.id)).toBe(3);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('allows booking exactly the remaining seats', async () => {
    const event = await createEvent({ seatsAvailable: 3 });

    const res = await request(app).post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(await seatsOf(event.id)).toBe(0);
  });

  it('rejects a past event with 409 EVENT_STARTED', async () => {
    const event = await createEvent({ startsAt: pastDate(1) });

    const res = await request(app).post(`/api/events/${event.id}/book`).set(auth(token)).send({ tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsOf(event.id)).toBe(100);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).post('/api/events/nope/book').set(auth(token)).send({ tickets: 1 });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('requires auth', async () => {
    const event = await createEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/bookings/me', () => {
  it('returns only my bookings, newest first, each with its event', async () => {
    const event = await createEvent();
    const other = await createUser();
    const older = await prisma.booking.create({
      data: { userId, eventId: event.id, tickets: 1, totalPrice: 500, bookedAt: new Date(Date.now() - 60_000) },
    });
    const newer = await prisma.booking.create({
      data: { userId, eventId: event.id, tickets: 2, totalPrice: 1000, bookedAt: new Date() },
    });
    await prisma.booking.create({
      data: { userId: other.user.id, eventId: event.id, tickets: 1, totalPrice: 500 },
    });

    const res = await request(app).get('/api/bookings/me').set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.map((b: { id: string }) => b.id)).toEqual([newer.id, older.id]);
    expect(res.body[0].event.name).toBe(event.name);
  });

  it('requires auth', async () => {
    const res = await request(app).get('/api/bookings/me');

    expect(res.status).toBe(401);
  });
});
