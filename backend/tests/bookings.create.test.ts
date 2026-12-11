import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

let userId: number;
let eventId: number;

const auth = (role = "USER") => ({
  Authorization: `Bearer ${jwt.sign({ userId, role }, "test-secret")}`,
});
const book = (body: object, id = eventId) =>
  request(app).post(`/api/events/${id}/book`).set(auth()).send(body);
const addSeats = (body: object, role = "ADMIN") =>
  request(app).post(`/api/events/${eventId}/add-seats`).set(auth(role)).send(body);
const seatsLeft = async () =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

beforeEach(async () => {
  const user = await prisma.user.create({
    data: { name: "Asha", email: "asha@example.com", passwordHash: "x" },
  });
  const event = await prisma.event.create({
    data: {
      code: "A1", name: "Show", venue: "Hall", category: "THEATRE",
      dateTime: new Date("2030-01-01T18:00:00Z"), ticketPrice: 500, seatsAvailable: 5,
    },
  });
  userId = user.id;
  eventId = event.id;
});

describe("Booking tickets", () => {
  it("stores the booking and reduces the seats", async () => {
    const res = await book({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ userId, eventId, tickets: 2, totalPrice: 1000, status: "CONFIRMED" });
    expect(res.body.createdAt).toBeDefined();
    expect(await seatsLeft()).toBe(3);
  });

  it("rejects invalid ticket counts", async () => {
    for (const tickets of [0, -1, 1.5, "2", undefined]) {
      const res = await book({ tickets });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Tickets must be a whole number of at least 1");
    }
    expect(await seatsLeft()).toBe(5);
  });

  it("rejects more tickets than are available", async () => {
    const res = await book({ tickets: 6 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Not enough seats available");
    expect(await seatsLeft()).toBe(5);
  });

  it("rejects a past event", async () => {
    await prisma.event.update({ where: { id: eventId }, data: { dateTime: new Date("2020-01-01") } });
    const res = await book({ tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("This event has already started");
  });

  it("returns 404 for an unknown event", async () => {
    const res = await book({ tickets: 1 }, 999999);
    expect(res.body.error).toBe("Event not found");
  });

  it("never oversells when two requests arrive together", async () => {
    const results = await Promise.all([book({ tickets: 5 }), book({ tickets: 5 })]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
    expect(await seatsLeft()).toBe(0);
  });
});

describe("Adding seats", () => {
  it("lets an admin add seats", async () => {
    const res = await addSeats({ seats: 50 });
    expect(res.status).toBe(200);
    expect(await seatsLeft()).toBe(55);
  });

  it("forbids regular users", async () => {
    expect((await addSeats({ seats: 50 }, "USER")).status).toBe(403);
  });

  it("rejects an invalid seat count", async () => {
    expect((await addSeats({ seats: 0 })).status).toBe(400);
  });
});

describe("Deleting a booked event", () => {
  it("is refused so booking records are kept", async () => {
    await prisma.booking.create({ data: { userId, eventId, tickets: 1, totalPrice: 500 } });
    const res = await request(app).delete(`/api/events/${eventId}`).set(auth("ADMIN"));

    expect(res.status).toBe(409);
  });
});
