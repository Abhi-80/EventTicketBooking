import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { bookingService } from '../services/booking.service';

export const bookingRouter = Router();

bookingRouter.use(requireAuth);

bookingRouter.get('/me', async (req, res) => {
  res.json(await bookingService.listMine(req.user!.id));
});

bookingRouter.post('/:id/cancel', async (req, res) => {
  res.json(await bookingService.cancel(req.user!.id, req.params.id));
});
