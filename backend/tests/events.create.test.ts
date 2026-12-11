import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

const tokenFor = (role: "USER" | "ADMIN") => jwt.sign({ userId: 1, role }, "test-secret");

const concert = {
  code: "MUS-01", name: "Indie Night", venue: "Town Hall", category: "CONCERT",
  dateTime: "2030-05-01T18:00:00Z", ticketPrice: 500, seatsAvailable: 100,
};

const create = (body: object, token = tokenFor("ADMIN")) =>
  request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send(body);

describe("POST /api/events", () => {
  beforeEach(async () => {
    await prisma.event.deleteMany();
  });

  it("requires a token", async () => {
    const res = await request(app).post("/api/events").send(concert);
    expect(res.status).toBe(401);
  });

  it("rejects an invalid token", async () => {
    const res = await create(concert, "not-a-token");
    expect(res.status).toBe(401);
  });

  it("forbids regular users", async () => {
    const res = await create(concert, tokenFor("USER"));
    expect(res.status).toBe(403);
  });

  it("lets an admin create an event", async () => {
    const res = await create(concert);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ code: "MUS-01", seatsAvailable: 100 });
  });

  it("rejects a duplicate event code", async () => {
    await create(concert);
    const res = await create(concert);
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("An event with this code already exists");
  });

  it("rejects invalid details", async () => {
    const res = await create({ ...concert, seatsAvailable: -5 });
    expect(res.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });
});
