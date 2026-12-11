import { AppError } from "../errors";
import { prisma } from "../prisma";

export function bookTickets(userId: number, eventId: number, tickets: number) {
  return prisma.$transaction(async (tx) => {
    // Check and decrement in one statement so seats cannot be oversold.
    const { count } = await tx.event.updateMany({
      where: { id: eventId, seatsAvailable: { gte: tickets }, dateTime: { gt: new Date() } },
      data: { seatsAvailable: { decrement: tickets } },
    });

    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) throw new AppError(404, "Event not found");
    if (count === 0) {
      const started = event.dateTime <= new Date();
      throw new AppError(400, started ? "This event has already started" : "Not enough seats available");
    }

    return tx.booking.create({
      data: { userId, eventId, tickets, totalPrice: event.ticketPrice * tickets },
    });
  });
}

export function listBookings(userId: number) {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function cancelBooking(userId: number, id: number) {
  const booking = await prisma.booking.findUnique({ where: { id }, include: { event: true } });
  if (!booking) throw new AppError(404, "Booking not found");
  if (booking.userId !== userId) throw new AppError(403, "You can only cancel your own booking");
  if (booking.event.dateTime <= new Date()) throw new AppError(400, "This event has already started");

  return prisma.$transaction(async (tx) => {
    // Only a confirmed booking changes, so seats are returned exactly once.
    const { count } = await tx.booking.updateMany({
      where: { id, status: "CONFIRMED" },
      data: { status: "CANCELLED" },
    });
    if (count === 0) throw new AppError(400, "Booking is already cancelled");

    await tx.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });
    return tx.booking.findUniqueOrThrow({ where: { id } });
  });
}
