import request from 'supertest';
import app from '../src/app';
import { resetDb } from './helpers/db';

const validUser = { name: 'Ann', email: 'ann@example.com', password: 'Secret123!' };

beforeEach(resetDb);

describe('POST /api/auth/register', () => {
  it('creates a USER and returns a token without the password hash', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user).toMatchObject({ name: 'Ann', email: 'ann@example.com', role: 'USER' });
    expect(typeof res.body.user.id).toBe('string');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('lowercases the email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'Ann@Example.com' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('ann@example.com');
  });

  it('rejects a duplicate email with 409 EMAIL_TAKEN', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('rejects a short password with 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('ignores a role in the body (always USER)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'ADMIN' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('USER');
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(validUser);
  });

  it('returns a token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user.email).toBe('ann@example.com');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('accepts a differently-cased email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ANN@EXAMPLE.COM', password: validUser.password });

    expect(res.status).toBe(200);
  });

  it('rejects a wrong password with 401 UNAUTHORIZED', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'WrongPass1!' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects an unknown email with the same 401 (no account enumeration)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: validUser.password });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
});
