import request from "supertest";
import jwt from "jsonwebtoken";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/prisma";

const token = jwt.sign({ userId: 1, role: "USER" }, "test-secret");
const search = (query: object) =>
  request(app).get("/api/events/search").query(query).set("Authorization", `Bearer ${token}`);

const codes = async (query: object) => {
  const res = await search(query);
  expect(res.status).toBe(200);
  return res.body.map((event: { code: string }) => event.code);
};

describe("GET /api/events/search", () => {
  beforeEach(async () => {
    await prisma.event.deleteMany();
    const rows = [
      ["JAZZ", "Jazz Evening", "Town Hall", "CONCERT", "2030-01-10", 500],
      ["TECH", "Tech Summit", "Convention Centre", "CONFERENCE", "2030-03-15", 1500],
      ["CRIC", "Cricket Final", "City Stadium", "SPORTS", "2030-06-20", 900],
      ["OLD", "Old Jazz Show", "Town Hall", "CONCERT", "2020-01-01", 500],
    ] as const;
    for (const [code, name, venue, category, date, ticketPrice] of rows) {
      await prisma.event.create({
        data: {
          code, name, venue, category, ticketPrice,
          dateTime: new Date(`${date}T12:00:00Z`), seatsAvailable: 50,
        },
      });
    }
  });

  it("matches part of a name, ignoring case", async () => {
    expect(await codes({ name: "jazz" })).toEqual(["JAZZ"]);
  });

  it("filters by venue", async () => {
    expect(await codes({ venue: "stadium" })).toEqual(["CRIC"]);
  });

  it("filters by category", async () => {
    expect(await codes({ category: "CONFERENCE" })).toEqual(["TECH"]);
  });

  it("filters by date range, including the end date", async () => {
    expect(await codes({ from: "2030-02-01", to: "2030-06-20" })).toEqual(["TECH", "CRIC"]);
  });

  it("filters by price range", async () => {
    expect(await codes({ minPrice: 600, maxPrice: 1000 })).toEqual(["CRIC"]);
  });

  it("never returns past events", async () => {
    expect(await codes({ to: "2025-01-01" })).toEqual([]);
  });

  it("rejects invalid filters", async () => {
    expect((await search({ category: "PARTY" })).status).toBe(400);
    expect((await search({ minPrice: 900, maxPrice: 100 })).status).toBe(400);
  });
});
