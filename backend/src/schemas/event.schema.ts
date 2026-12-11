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
