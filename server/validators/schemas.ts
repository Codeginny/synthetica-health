import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato YYYY-MM-DD');
export const STATUSES = ['pendiente', 'confirmado', 'completado', 'cancelado'] as const;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const filtersSchema = z
  .object({
    from: isoDate,
    to: isoDate,
    doctor: z.string().max(100).nullish().transform((v) => v || null),
    status: z.enum(STATUSES).nullish().transform((v) => v || null),
  })
  .refine((f) => f.from <= f.to, { message: '"from" debe ser <= "to"', path: ['from'] });

export const assistantQuerySchema = z.object({
  question: z.string().trim().min(3).max(500),
  filters: filtersSchema,
});

export type Filters = z.infer<typeof filtersSchema>;
export type AssistantQuery = z.infer<typeof assistantQuerySchema>;
