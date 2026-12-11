import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

const user = { name: "Asha", email: "asha@example.com", password: "Secret123!" };
const login = (body: object) => request(app).post("/api/auth/login").send(body);

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
    await request(app).post("/api/auth/register").send(user);
  });

  it("returns a token for correct credentials", async () => {
    const res = await login({ email: user.email, password: user.password });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: user.email, role: "USER" });
    expect(res.body.user).not.toHaveProperty("passwordHash");
    expect(jwt.verify(res.body.token, "test-secret")).toMatchObject({
      userId: res.body.user.id,
      role: "USER",
    });
  });

  it("rejects a wrong password", async () => {
    const res = await login({ email: user.email, password: "WrongPass1!" });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Invalid email or password");
  });

  it("gives the same error for an unknown email", async () => {
    const res = await login({ email: "nobody@example.com", password: user.password });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Invalid email or password");
  });

  it("rejects missing fields", async () => {
    const res = await login({});

    expect(res.status).toBe(400);
  });
});
