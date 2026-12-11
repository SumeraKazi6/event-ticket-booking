import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { MyBookings } from "./MyBookings";

const event = {
  id: 1, code: "A1", name: "Jazz Evening", venue: "Town Hall", category: "CONCERT",
  dateTime: "2030-01-01T18:00:00Z", ticketPrice: 500, seatsAvailable: 10,
};
const booking = (over = {}) => ({
  id: 7, tickets: 2, totalPrice: 1000, status: "CONFIRMED",
  createdAt: "2026-12-01T10:00:00Z", event, ...over,
});
const stubApi = (items: object[]) => {
  const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify(items)));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("MyBookings", () => {
  it("lists bookings with total and status", async () => {
    stubApi([booking()]);
    render(<MyBookings token="t" />);

    expect(await screen.findByText("Jazz Evening")).toBeInTheDocument();
    expect(screen.getByText(/1000/)).toBeInTheDocument();
    expect(screen.getByText("CONFIRMED")).toBeInTheDocument();
  });

  it("offers Cancel only on bookings that can still be cancelled", async () => {
    stubApi([
      booking({ id: 1 }),
      booking({ id: 2, status: "CANCELLED" }),
      booking({ id: 3, event: { ...event, dateTime: "2020-01-01T00:00:00Z" } }),
    ]);
    render(<MyBookings token="t" />);

    expect(await screen.findAllByRole("button", { name: "Cancel" })).toHaveLength(1);
  });

  it("cancels a booking", async () => {
    const fetchMock = stubApi([booking()]);
    render(<MyBookings token="t" />);

    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));

    expect(await screen.findByText("Booking cancelled")).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => url.endsWith("/bookings/7/cancel"))).toBe(true);
  });

  it("explains when there are no bookings", async () => {
    stubApi([]);
    render(<MyBookings token="t" />);

    expect(await screen.findByText("You have no bookings yet.")).toBeInTheDocument();
  });
});
