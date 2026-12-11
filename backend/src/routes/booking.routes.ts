import { Router } from "express";
import { parseId } from "../parse-id";
import { requireAuth } from "../middleware/auth";
import { cancelBooking, listBookings } from "../services/booking.service";

export const bookingRouter = Router();
bookingRouter.use(requireAuth);

bookingRouter.get("/me", async (_req, res) => {
  res.json(await listBookings(res.locals.user.userId));
});

bookingRouter.post("/:id/cancel", async (req, res) => {
  res.json(await cancelBooking(res.locals.user.userId, parseId(req.params.id, "Booking")));
});

