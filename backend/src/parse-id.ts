import { AppError } from "./errors";

/** Converts a route parameter to a positive integer ID, or responds with 404. */
export function parseId(value: unknown, resource = "Event"): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError(404, `${resource} not found`);
  return id;
}
