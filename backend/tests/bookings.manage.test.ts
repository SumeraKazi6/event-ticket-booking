import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

let ownerId: number;
let otherId: number;
let eventId: number;
let bookingId: number;

const auth = (userId: number) => ({
  Authorization: `Bearer ${jwt.sign({ userId, role: "USER" }, "test-secret")}`,
});
const cancel = (userId = ownerId, id = bookingId) =>
  request(app).post(`/api/bookings/${id}/cancel`).set(auth(userId));
const seatsLeft = async () =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;
const makeUser = (email: string) =>
  prisma.user.create({ data: { name: email, email, passwordHash: "x" } });

beforeEach(async () => {
  ownerId = (await makeUser("owner@example.com")).id;
  otherId = (await makeUser("other@example.com")).id;
  eventId = (await prisma.event.create({
    data: {
      code: "A1", name: "Show", venue: "Hall", category: "THEATRE",
      dateTime: new Date("2030-01-01T18:00:00Z"), ticketPrice: 500, seatsAvailable: 3,
    },
  })).id;
  bookingId = (await prisma.booking.create({
    data: { userId: ownerId, eventId, tickets: 2, totalPrice: 1000 },
  })).id;
});

describe("GET /api/bookings/me", () => {
  it("requires a token", async () => {
    expect((await request(app).get("/api/bookings/me")).status).toBe(401);
  });

  it("returns only the user's bookings with event details", async () => {
    const mine = await request(app).get("/api/bookings/me").set(auth(ownerId));
    const theirs = await request(app).get("/api/bookings/me").set(auth(otherId));

    expect(mine.body).toHaveLength(1);
    expect(mine.body[0]).toMatchObject({ id: bookingId, event: { name: "Show" } });
    expect(theirs.body).toEqual([]);
  });
});

describe("POST /api/bookings/:id/cancel", () => {
  it("cancels the booking and returns the seats", async () => {
    const res = await cancel();

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("CANCELLED");
    expect(await seatsLeft()).toBe(5);
  });

  it("forbids cancelling someone else's booking", async () => {
    expect((await cancel(otherId)).status).toBe(403);
    expect(await seatsLeft()).toBe(3);
  });

  it("cannot cancel twice", async () => {
    await cancel();
    const res = await cancel();

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Booking is already cancelled");
    expect(await seatsLeft()).toBe(5);
  });

  it("cannot cancel after the event has started", async () => {
    await prisma.event.update({ where: { id: eventId }, data: { dateTime: new Date("2020-01-01") } });

    expect((await cancel()).status).toBe(400);
    expect(await seatsLeft()).toBe(3);
  });

  it("returns 404 for an unknown booking", async () => {
    expect((await cancel(ownerId, 999999)).body.error).toBe("Booking not found");
  });

  it("returns seats only once for simultaneous cancels", async () => {
    const results = await Promise.all([cancel(), cancel()]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 400]);
    expect(await seatsLeft()).toBe(5);
  });
});
