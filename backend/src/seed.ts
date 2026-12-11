import "dotenv/config";
import { prisma } from "./prisma";
import { ensureAdmin } from "./services/admin.service";

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env");
  }
  await ensureAdmin({ name: "Admin", email: ADMIN_EMAIL.toLowerCase(), password: ADMIN_PASSWORD });
  console.log("Admin account is ready");
}

main().finally(() => prisma.$disconnect());
