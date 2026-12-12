import { Router } from 'express';
import { validateBody } from '../middleware/validate';
import { loginSchema, registerSchema } from '../schemas/auth.schema';
import { authService } from '../services/auth.service';

export const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), async (req, res) => {
  res.status(201).json(await authService.register(req.body));
});

authRouter.post('/login', validateBody(loginSchema), async (req, res) => {
  res.json(await authService.login(req.body));
});
