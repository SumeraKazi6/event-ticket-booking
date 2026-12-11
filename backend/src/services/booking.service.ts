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
