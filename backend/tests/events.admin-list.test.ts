import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

const auth = (role: "USER" | "ADMIN") => ({
  Authorization: `Bearer ${jwt.sign({ userId: 1, role }, "test-secret")}`,
});

describe("GET /api/events/all", () => {
  it("forbids regular users", async () => {
    const res = await request(app).get("/api/events/all").set(auth("USER"));
    expect(res.status).toBe(403);
  });

  it("lets an admin see past and upcoming events, newest first", async () => {
    for (const [code, date] of [["PAST", "2020-01-01"], ["SOON", "2030-01-01"], ["LATER", "2031-01-01"]]) {
      await prisma.event.create({
        data: {
          code, name: code, venue: "Hall", category: "OTHER",
          dateTime: new Date(`${date}T10:00:00Z`), ticketPrice: 100, seatsAvailable: 5,
        },
      });
    }

    const res = await request(app).get("/api/events/all").set(auth("ADMIN"));

    expect(res.status).toBe(200);
    expect(res.body.map((e: { code: string }) => e.code)).toEqual(["LATER", "SOON", "PAST"]);
  });
});
