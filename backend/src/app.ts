import cors from 'cors';
import express from 'express';
import { AppError, errorHandler } from './lib/errors';
import { authRouter } from './routes/auth.routes';
import { bookingRouter } from './routes/booking.routes';
import { eventRouter } from './routes/event.routes';

/**
 * Builds the Express application without starting a server, so tests can
 * drive it with Supertest and `server.ts` can listen on a port.
 */
const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/events', eventRouter);
app.use('/api/bookings', bookingRouter);

// Anything not matched above is a 404 in the standard error shape.
app.use((_req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', 'Route not found'));
});

app.use(errorHandler);

export default app;
