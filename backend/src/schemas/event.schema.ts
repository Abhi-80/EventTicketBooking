import { z } from 'zod';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type Category = (typeof CATEGORIES)[number];

const eventFields = {
  code: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(120),
  venue: z.string().trim().min(1).max(120),
  category: z.enum(CATEGORIES),
  startsAt: z.coerce.date(),
  price: z.number().min(0),
};

export const createEventSchema = z.object({
  ...eventFields,
  seatsAvailable: z.number().int().min(0),
});

/** Seats are deliberately absent: they change only through add-seats and bookings. */
export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to update' });

export const addSeatsSchema = z.object({
  seats: z.number().int().min(1),
});

/** All filters optional; values arrive as strings from the query string and are coerced. */
export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).optional(),
  venue: z.string().trim().min(1).optional(),
  category: z.enum(CATEGORIES).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchFilters = z.infer<typeof searchQuerySchema>;
