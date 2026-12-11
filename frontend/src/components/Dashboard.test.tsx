import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Dashboard } from "./Dashboard";
import { EventCard } from "./EventCard";

const event = {
  id: 1, code: "A1", name: "Jazz Evening", venue: "Town Hall", category: "CONCERT",
  dateTime: "2030-01-01T18:00:00Z", ticketPrice: 500, seatsAvailable: 10,
};
const stubApi = () => {
  const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify([event])));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("EventCard", () => {
  it("shows the event details", () => {
    render(<EventCard event={event} onBook={vi.fn()} />);
    expect(screen.getByText("Jazz Evening")).toBeInTheDocument();
    expect(screen.getByText(/Town Hall/)).toBeInTheDocument();
  });

  it("books the chosen number of tickets", async () => {
    const onBook = vi.fn();
    render(<EventCard event={event} onBook={onBook} />);
    const input = screen.getByLabelText("Tickets for Jazz Evening");
    await userEvent.clear(input);
    await userEvent.type(input, "3");
    await userEvent.click(screen.getByRole("button", { name: /^book/i }));
    expect(onBook).toHaveBeenCalledWith(3);
  });

  it("disables booking when sold out", () => {
    render(<EventCard event={{ ...event, seatsAvailable: 0 }} onBook={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });

  it("disables booking when the event has started", () => {
    render(<EventCard event={{ ...event, dateTime: "2020-01-01T00:00:00Z" }} onBook={vi.fn()} />);
    expect(screen.getByRole("button", { name: /started/i })).toBeDisabled();
  });
});

describe("Dashboard", () => {
  it("loads upcoming events", async () => {
    stubApi();
    render(<Dashboard token="t" />);
    expect(await screen.findByText("Jazz Evening")).toBeInTheDocument();
  });

  it("searches with the chosen filters", async () => {
    const fetchMock = stubApi();
    render(<Dashboard token="t" />);
    await userEvent.type(screen.getByLabelText("Event name"), "jazz");
    await userEvent.click(screen.getByRole("button", { name: /search/i }));
    await vi.waitFor(() => expect(fetchMock.mock.lastCall?.[0]).toContain("/events/search?name=jazz"));
  });

  it("books and confirms", async () => {
    const fetchMock = stubApi();
    render(<Dashboard token="t" />);
    await userEvent.click(await screen.findByRole("button", { name: /^book/i }));
    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => url.endsWith("/events/1/book"))).toBe(true);
  });
});

