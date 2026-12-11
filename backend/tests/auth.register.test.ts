import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

const validUser = { name: "Asha", email: "asha@example.com", password: "Secret123!" };
const register = (body: object) => request(app).post("/api/auth/register").send(body);

describe("POST /api/auth/register", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  it("creates a user without exposing the password", async () => {
    const res = await register(validUser);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(Number),
      name: "Asha",
      email: "asha@example.com",
      role: "USER",
    });
  });

  it("stores the password as a hash", async () => {
    await register(validUser);
    const user = await prisma.user.findUnique({ where: { email: validUser.email } });

    expect(user?.passwordHash).toBeDefined();
    expect(user?.passwordHash).not.toBe(validUser.password);
  });

  it("rejects a duplicate email", async () => {
    await register(validUser);
    const res = await register(validUser);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Email is already registered");
  });

  it("rejects invalid input", async () => {
    const res = await register({ name: "", email: "wrong", password: "123" });

    expect(res.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });

  it("does not let a user make themselves admin", async () => {
    const res = await register({ ...validUser, role: "ADMIN" });

    expect(res.body.role).toBe("USER");
  });
});
