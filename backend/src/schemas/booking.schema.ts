import { z } from 'zod';

/** A whole number of tickets, at least 1. No coercion: "2" is rejected. */
export const bookSchema = z.object({
  tickets: z.number().int().min(1),
});

export type BookInput = z.infer<typeof bookSchema>;
