import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/lib/prisma';
import { auth, createUser } from './helpers/auth';
import { createEvent, futureDate, pastDate } from './helpers/events';
import { resetDb } from './helpers/db';

const newEvent = () => ({
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'Arena',
  category: 'concert',
  startsAt: futureDate(7).toISOString(),
  price: 1500,
  seatsAvailable: 50,
});

let adminToken: string;
let userToken: string;

beforeEach(async () => {
  await resetDb();
  adminToken = (await createUser('ADMIN')).token;
  userToken = (await createUser('USER')).token;
});

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const payload = newEvent();
    const res = await request(app).post('/api/events').set(auth(adminToken)).send(payload);

    expect(res.status).toBe(201);
    expect(typeof res.body.id).toBe('string');
    expect(res.body).toMatchObject({ ...payload, startsAt: payload.startsAt });
  });

  it('rejects a non-admin with 403 FORBIDDEN', async () => {
    const res = await request(app).post('/api/events').set(auth(userToken)).send(newEvent());

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('rejects a missing token with 401 UNAUTHORIZED', async () => {
    const res = await request(app).post('/api/events').send(newEvent());

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects a garbage token with 401', async () => {
    const res = await request(app)
      .post('/api/events')
      .set({ Authorization: 'Bearer garbage' })
      .send(newEvent());

    expect(res.status).toBe(401);
  });

  it('rejects a bare "Bearer" header with 401', async () => {
    const res = await request(app).post('/api/events').set({ Authorization: 'Bearer' }).send(newEvent());

    expect(res.status).toBe(401);
  });

  it('rejects an invalid startsAt with 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .post('/api/events')
      .set(auth(adminToken))
      .send({ ...newEvent(), startsAt: 'not a date' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects a bad category with 400', async () => {
    const res = await request(app)
      .post('/api/events')
      .set(auth(adminToken))
      .send({ ...newEvent(), category: 'circus' });

    expect(res.status).toBe(400);
  });

  it('rejects a duplicate code with 409 DUPLICATE_EVENT_CODE', async () => {
    await createEvent({ code: 'ROCK-01' });
    const res = await request(app).post('/api/events').set(auth(adminToken)).send(newEvent());

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });
});

describe('GET /api/events', () => {
  it('returns only upcoming events, soonest first', async () => {
    const later = await createEvent({ startsAt: futureDate(10) });
    const soon = await createEvent({ startsAt: futureDate(2) });
    await createEvent({ startsAt: pastDate(1) });

    const res = await request(app).get('/api/events').set(auth(userToken));

    expect(res.status).toBe(200);
    expect(res.body.map((e: { id: string }) => e.id)).toEqual([soon.id, later.id]);
  });

  it('requires auth', async () => {
    const res = await request(app).get('/api/events');

    expect(res.status).toBe(401);
  });
});

describe('PUT /api/events/:id', () => {
  it('updates a subset of fields and keeps the rest', async () => {
    const event = await createEvent({ name: 'Old', venue: 'Hall A' });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ name: 'New' });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: event.id, name: 'New', venue: 'Hall A' });
  });

  it('allows keeping its own code', async () => {
    const event = await createEvent({ code: 'KEEP-01' });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ code: 'KEEP-01', name: 'Renamed' });

    expect(res.status).toBe(200);
    expect(res.body.code).toBe('KEEP-01');
  });

  it("rejects another event's code with 409 DUPLICATE_EVENT_CODE", async () => {
    await createEvent({ code: 'TAKEN-01' });
    const event = await createEvent({ code: 'MINE-01' });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ code: 'TAKEN-01' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });

  it('does not change seatsAvailable even if sent', async () => {
    const event = await createEvent({ seatsAvailable: 100 });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ name: 'New', seatsAvailable: 1 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(100);
    const stored = await prisma.event.findUnique({ where: { id: event.id } });
    expect(stored?.seatsAvailable).toBe(100);
  });

  it('returns 404 NOT_FOUND for an unknown id', async () => {
    const res = await request(app)
      .put('/api/events/does-not-exist')
      .set(auth(adminToken))
      .send({ name: 'New' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('rejects a non-admin with 403', async () => {
    const event = await createEvent();
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(userToken))
      .send({ name: 'New' });

    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/events/:id', () => {
  it('deletes and returns 204; a second delete is 404', async () => {
    const event = await createEvent();

    const first = await request(app).delete(`/api/events/${event.id}`).set(auth(adminToken));
    expect(first.status).toBe(204);

    const second = await request(app).delete(`/api/events/${event.id}`).set(auth(adminToken));
    expect(second.status).toBe(404);
  });

  it('rejects a non-admin with 403', async () => {
    const event = await createEvent();
    const res = await request(app).delete(`/api/events/${event.id}`).set(auth(userToken));

    expect(res.status).toBe(403);
  });
});
