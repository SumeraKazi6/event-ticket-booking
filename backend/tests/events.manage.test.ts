import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

const auth = (role: "USER" | "ADMIN" = "ADMIN") => ({
  Authorization: `Bearer ${jwt.sign({ userId: 1, role }, "test-secret")}`,
});

const makeEvent = (code: string, dateTime = "2030-05-01T18:00:00Z") =>
  prisma.event.create({
    data: {
      code, name: code, venue: "Town Hall", category: "CONCERT",
      dateTime: new Date(dateTime), ticketPrice: 500, seatsAvailable: 100,
    },
  });

describe("Managing events", () => {
  beforeEach(async () => {
    await prisma.event.deleteMany();
  });

  it("requires a token to list events", async () => {
    expect((await request(app).get("/api/events")).status).toBe(401);
  });

  it("lists only upcoming events, soonest first", async () => {
    await makeEvent("LATER", "2031-01-01T10:00:00Z");
    await makeEvent("SOON", "2030-01-01T10:00:00Z");
    await makeEvent("PAST", "2020-01-01T10:00:00Z");

    const res = await request(app).get("/api/events").set(auth("USER"));

    expect(res.status).toBe(200);
    expect(res.body.map((e: { code: string }) => e.code)).toEqual(["SOON", "LATER"]);
  });

  it("lets an admin update an event", async () => {
    const { id } = await makeEvent("A1");
    const res = await request(app).put(`/api/events/${id}`).set(auth()).send({ venue: "Arena" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ code: "A1", venue: "Arena" });
  });

  it("rejects changing to an existing code", async () => {
    await makeEvent("A1");
    const { id } = await makeEvent("B2");
    const res = await request(app).put(`/api/events/${id}`).set(auth()).send({ code: "A1" });

    expect(res.status).toBe(409);
  });

  it("rejects an invalid update", async () => {
    const { id } = await makeEvent("A1");
    const res = await request(app).put(`/api/events/${id}`).set(auth()).send({ ticketPrice: -1 });

    expect(res.status).toBe(400);
  });

  it("forbids regular users from deleting", async () => {
    const { id } = await makeEvent("A1");
    const res = await request(app).delete(`/api/events/${id}`).set(auth("USER"));

    expect(res.status).toBe(403);
  });

  it("lets an admin delete an event", async () => {
    const { id } = await makeEvent("A1");
    const res = await request(app).delete(`/api/events/${id}`).set(auth());

    expect(res.status).toBe(204);
    expect(await prisma.event.count()).toBe(0);
  });

  it("returns a clear 404 for an unknown event", async () => {
    const res = await request(app).delete("/api/events/999999").set(auth());

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Event not found");
  });
});
