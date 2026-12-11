import { hasPrismaCode } from "../db-errors";
import { AppError } from "../errors";
import { prisma } from "../prisma";
import { EventInput, SearchInput } from "../schemas/event.schema";

function toAppError(error: unknown) {
  if (hasPrismaCode(error, "P2002")) return new AppError(409, "An event with this code already exists");
  if (hasPrismaCode(error, "P2025")) return new AppError(404, "Event not found");
  if (hasPrismaCode(error, "P2003")) return new AppError(409, "Cannot delete an event that has bookings");
  return error;
}

export async function createEvent(data: EventInput) {
  try {
    return await prisma.event.create({ data });
  } catch (error) {
    throw toAppError(error);
  }
}

export function listUpcomingEvents() {
  return prisma.event.findMany({
    where: { dateTime: { gt: new Date() } },
    orderBy: { dateTime: "asc" },
  });
}

export async function updateEvent(id: number, data: Partial<EventInput>) {
  try {
    return await prisma.event.update({ where: { id }, data });
  } catch (error) {
    throw toAppError(error);
  }
}

export async function deleteEvent(id: number) {
  try {
    await prisma.event.delete({ where: { id } });
  } catch (error) {
    throw toAppError(error);
  }
}



export function searchEvents({ name, venue, category, from, to, minPrice, maxPrice }: SearchInput) {
  return prisma.event.findMany({
    where: {
      name: { contains: name },
      venue: { contains: venue },
      category,
      dateTime: { gt: new Date(), gte: from, lte: to },
      ticketPrice: { gte: minPrice, lte: maxPrice },
    },
    orderBy: { dateTime: "asc" },
  });
}


export async function addSeats(id: number, seats: number) {
  try {
    return await prisma.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } });
  } catch (error) {
    throw toAppError(error);
  }
}

export function listAllEvents() {
  return prisma.event.findMany({ orderBy: { dateTime: "desc" } });
}
