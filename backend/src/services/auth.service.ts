import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { AppError } from "../errors";
import { prisma } from "../prisma";
import { RegisterInput } from "../schemas/auth.schema";

export async function registerUser({ name, email, password }: RegisterInput) {
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    return await prisma.user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true, role: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError(409, "Email is already registered");
    }
    throw error;
  }
}
