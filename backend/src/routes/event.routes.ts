import { Router } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { eventSchema, searchSchema } from "../schemas/event.schema";
import * as events from "../services/event.service";

const updateSchema = eventSchema.partial().refine((value) => Object.keys(value).length > 0);

const invalidField = (error: ZodError) =>
  new AppError(400, `Invalid event field: ${error.issues[0].path.join(".") || "body"}`);

function parseId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError(404, "Event not found");
  return id;
}

export const eventRouter = Router();
eventRouter.use(requireAuth);

eventRouter.get("/", async (_req, res) => {
  res.json(await events.listUpcomingEvents());
});

eventRouter.post("/", requireAdmin, async (req, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) throw invalidField(parsed.error);
  res.status(201).json(await events.createEvent(parsed.data));
});

eventRouter.put("/:id", requireAdmin, async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) throw invalidField(parsed.error);
  res.json(await events.updateEvent(parseId(req.params.id), parsed.data));
});

eventRouter.delete("/:id", requireAdmin, async (req, res) => {
  await events.deleteEvent(parseId(req.params.id));
  res.status(204).end();
});


eventRouter.get("/search", async (req, res) => {
  const parsed = searchSchema.safeParse(req.query);
  if (!parsed.success) throw new AppError(400, "Invalid search filters");
  res.json(await events.searchEvents(parsed.data));
});
