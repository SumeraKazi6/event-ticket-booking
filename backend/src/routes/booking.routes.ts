import { Router } from "express";
import { AppError } from "../errors";
import { requireAuth } from "../middleware/auth";
import { cancelBooking, listBookings } from "../services/booking.service";

export const bookingRouter = Router();
bookingRouter.use(requireAuth);

bookingRouter.get("/me", async (_req, res) => {
  res.json(await listBookings(res.locals.user.userId));
});

bookingRouter.post("/:id/cancel", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new AppError(404, "Booking not found");
  res.json(await cancelBooking(res.locals.user.userId, id));
});
