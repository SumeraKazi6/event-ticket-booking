import request from "supertest";
import bcrypt from "bcryptjs";
import { describe, it, expect } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";
import { ensureAdmin } from "../src/services/admin.service";

const admin = { name: "Admin", email: "admin@example.com", password: "AdminPass123!" };

describe("CORS", () => {
  it("allows the frontend origin", async () => {
    const res = await request(app).get("/api/health").set("Origin", "http://localhost:5173");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });
});

describe("ensureAdmin", () => {
  it("creates an admin with a hashed password", async () => {
    await ensureAdmin(admin);
    const user = await prisma.user.findUniqueOrThrow({ where: { email: admin.email } });

    expect(user.role).toBe("ADMIN");
    expect(await bcrypt.compare(admin.password, user.passwordHash)).toBe(true);
  });

  it("can be run twice without creating duplicates", async () => {
    await ensureAdmin(admin);
    await ensureAdmin(admin);

    expect(await prisma.user.count()).toBe(1);
  });
});
