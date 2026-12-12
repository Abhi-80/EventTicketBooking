import request from 'supertest';
import app from '../src/app';
import { auth, createUser } from './helpers/auth';
import { createEvent, futureDate, pastDate } from './helpers/events';
import { resetDb } from './helpers/db';

let token: string;

beforeEach(async () => {
  await resetDb();
  token = (await createUser()).token;
  await createEvent({ name: 'Rock Night', venue: 'Arena', category: 'concert', startsAt: futureDate(3), price: 1500 });
  await createEvent({ name: 'Tech Summit', venue: 'Convention Centre', category: 'conference', startsAt: futureDate(10), price: 3000 });
  await createEvent({ name: 'Derby', venue: 'Stadium', category: 'sports', startsAt: futureDate(20), price: 800 });
  await createEvent({ name: 'Old Show', venue: 'Arena', category: 'theatre', startsAt: pastDate(2), price: 200 });
});

function search(query: Record<string, string>) {
  return request(app).get('/api/events/search').query(query).set(auth(token));
}

function names(res: request.Response): string[] {
  return res.body.map((e: { name: string }) => e.name);
}

describe('GET /api/events/search', () => {
  it('with no filters behaves like the upcoming list', async () => {
    const res = await search({});

    expect(res.status).toBe(200);
    expect(names(res)).toEqual(['Rock Night', 'Tech Summit', 'Derby']);
  });

  it('filters by name substring, case-insensitively', async () => {
    expect(names(await search({ q: 'rock' }))).toEqual(['Rock Night']);
  });

  it('filters by venue', async () => {
    expect(names(await search({ venue: 'arena' }))).toEqual(['Rock Night']);
  });

  it('filters by category', async () => {
    expect(names(await search({ category: 'sports' }))).toEqual(['Derby']);
  });

  it('filters by date range (inclusive)', async () => {
    const res = await search({ from: futureDate(5).toISOString(), to: futureDate(15).toISOString() });

    expect(names(res)).toEqual(['Tech Summit']);
  });

  it('filters by price range', async () => {
    expect(names(await search({ minPrice: '1000', maxPrice: '2000' }))).toEqual(['Rock Night']);
  });

  it('combines filters', async () => {
    expect(names(await search({ category: 'concert', maxPrice: '1000' }))).toEqual([]);
  });

  it('returns an empty list when from is after to', async () => {
    const res = await search({ from: futureDate(15).toISOString(), to: futureDate(5).toISOString() });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('rejects an unparseable date with 400 VALIDATION_ERROR', async () => {
    const res = await search({ from: 'yesterday' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects a bad category with 400', async () => {
    expect((await search({ category: 'circus' })).status).toBe(400);
  });

  it('requires auth', async () => {
    const res = await request(app).get('/api/events/search');

    expect(res.status).toBe(401);
  });
});
