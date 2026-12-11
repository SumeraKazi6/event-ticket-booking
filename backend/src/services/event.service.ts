import { Prisma } from "@prisma/client";
import { AppError } from "../errors";
import { prisma } from "../prisma";
import { EventInput } from "../schemas/event.schema";

export async function createEvent(data: EventInput) {
  try {
    return await prisma.event.create({ data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError(409, "An event with this code already exists");
    }
    throw error;
  }
}
