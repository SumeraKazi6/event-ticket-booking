import { Prisma } from "@prisma/client";
import { AppError } from "../errors";
import { prisma } from "../prisma";
import { EventInput } from "../schemas/event.schema";

function toAppError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return new AppError(409, "An event with this code already exists");
    if (error.code === "P2025") return new AppError(404, "Event not found");
  }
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
