import { Category } from "@prisma/client";
import { z } from "zod";

export const eventSchema = z.object({
  code: z.string().trim().min(1).toUpperCase(),
  name: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  category: z.nativeEnum(Category),
  dateTime: z.string().datetime({ offset: true }).transform((value) => new Date(value)),
  ticketPrice: z.number().int().min(0),
  seatsAvailable: z.number().int().min(0),
});

export type EventInput = z.infer<typeof eventSchema>;

// A plain date such as 2030-06-20 is expanded to the given time of that day (UTC).
const dateBound = (time: string) =>
  z
    .union([
      z.string().datetime({ offset: true }),
      z.string().date().transform((day) => `${day}T${time}Z`),
    ])
    .transform((value) => new Date(value))
    .optional();

const price = z.coerce.number().int().min(0).optional();

export const searchSchema = z
  .object({
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: z.nativeEnum(Category).optional(),
    from: dateBound("00:00:00.000"),
    to: dateBound("23:59:59.999"),
    minPrice: price,
    maxPrice: price,
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice);

export type SearchInput = z.infer<typeof searchSchema>;
