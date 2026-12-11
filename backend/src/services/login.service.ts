import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { jwtSecret } from "../config";
import { AppError } from "../errors";
import { prisma } from "../prisma";
import { LoginInput } from "../schemas/auth.schema";

export async function loginUser({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, "Invalid email or password");
  }

  const { id, name, role } = user;
  const token = jwt.sign({ userId: id, role }, jwtSecret(), { expiresIn: "8h" });
  return { token, user: { id, name, email: user.email, role } };
}
