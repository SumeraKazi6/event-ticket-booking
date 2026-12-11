import bcrypt from "bcryptjs";
import { prisma } from "../prisma";

/** Creates the admin account, or updates it if the email already exists. */
export async function ensureAdmin({ name, email, password }: { name: string; email: string; password: string }) {
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN", passwordHash },
    create: { name, email, passwordHash, role: "ADMIN" },
  });
}
