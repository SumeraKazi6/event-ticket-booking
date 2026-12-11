import { beforeEach } from "vitest";
import { prisma } from "../src/prisma";

// Clear tables in foreign-key order so test files cannot affect each other.
beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
});
