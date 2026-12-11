import { Router } from "express";
import { AppError } from "../errors";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { eventSchema } from "../schemas/event.schema";
import { createEvent } from "../services/event.service";

export const eventRouter = Router();
eventRouter.use(requireAuth);

eventRouter.post("/", requireAdmin, async (req, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(400, `Invalid event field: ${parsed.error.issues[0].path.join(".")}`);
  }
  res.status(201).json(await createEvent(parsed.data));
});
