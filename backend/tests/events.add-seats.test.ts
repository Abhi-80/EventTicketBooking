import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/lib/prisma';
import { auth, createUser } from './helpers/auth';
import { createEvent } from './helpers/events';
import { resetDb } from './helpers/db';

let adminToken: string;
let userToken: string;
let eventId: string;

beforeEach(async () => {
  await resetDb();
  adminToken = (await createUser('ADMIN')).token;
  userToken = (await createUser('USER')).token;
  eventId = (await createEvent({ seatsAvailable: 100 })).id;
});

describe('POST /api/events/:id/add-seats', () => {
  it('lets an admin add seats (200, seatsAvailable += seats)', async () => {
    const res = await request(app).post(`/api/events/${eventId}/add-seats`).set(auth(adminToken)).send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(150);
    const stored = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(stored.seatsAvailable).toBe(150);
  });

  it('rejects seats 0 with 400', async () => {
    const res = await request(app).post(`/api/events/${eventId}/add-seats`).set(auth(adminToken)).send({ seats: 0 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects a string "10" with 400', async () => {
    const res = await request(app).post(`/api/events/${eventId}/add-seats`).set(auth(adminToken)).send({ seats: '10' });

    expect(res.status).toBe(400);
  });

  it('rejects a non-admin with 403', async () => {
    const res = await request(app).post(`/api/events/${eventId}/add-seats`).set(auth(userToken)).send({ seats: 10 });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).post('/api/events/nope/add-seats').set(auth(adminToken)).send({ seats: 10 });

    expect(res.status).toBe(404);
  });
});
