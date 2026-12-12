import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import { bookSchema } from '../schemas/booking.schema';
import { addSeatsSchema, createEventSchema, searchQuerySchema, updateEventSchema } from '../schemas/event.schema';
import { bookingService } from '../services/booking.service';
import { eventService } from '../services/event.service';

export const eventRouter = Router();

// Every event route needs a logged-in user.
eventRouter.use(requireAuth);

eventRouter.get('/', async (_req, res) => {
  res.json(await eventService.listUpcoming());
});

// Declared before any "/:id" route so "search" is never read as an id.
eventRouter.get('/search', validateQuery(searchQuerySchema), async (_req, res) => {
  res.json(await eventService.search(res.locals.query));
});

eventRouter.post('/', requireAdmin, validateBody(createEventSchema), async (req, res) => {
  res.status(201).json(await eventService.create(req.body));
});

eventRouter.put('/:id', requireAdmin, validateBody(updateEventSchema), async (req, res) => {
  res.json(await eventService.update(req.params.id, req.body));
});

eventRouter.delete('/:id', requireAdmin, async (req, res) => {
  await eventService.remove(req.params.id);
  res.status(204).end();
});

eventRouter.post('/:id/add-seats', requireAdmin, validateBody(addSeatsSchema), async (req, res) => {
  res.json(await eventService.addSeats(req.params.id, req.body.seats));
});

eventRouter.post('/:id/book', validateBody(bookSchema), async (req, res) => {
  res.status(201).json(await bookingService.book(req.user!.id, req.params.id, req.body.tickets));
});
