import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { AdminPanel } from "./AdminPanel";

const event = {
  id: 1, code: "A1", name: "Jazz Evening", venue: "Town Hall", category: "CONCERT",
  dateTime: "2030-01-01T18:00:00Z", ticketPrice: 500, seatsAvailable: 10,
};

const stubApi = (failure?: { status: number; error: string }) => {
  const fetchMock = vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
    if (init.method === "GET") return new Response(JSON.stringify([event]));
    if (failure) return new Response(JSON.stringify({ error: failure.error }), { status: failure.status });
    return init.method === "DELETE" ? new Response(null, { status: 204 }) : new Response("{}");
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};
const sentTo = (fetchMock: ReturnType<typeof vi.fn>, suffix: string, method: string) =>
  fetchMock.mock.calls.find(([url, init]) => url.endsWith(suffix) && init.method === method);

describe("AdminPanel", () => {
  it("lists events with edit and delete actions", async () => {
    stubApi();
    render(<AdminPanel token="t" />);

    expect(await screen.findByText("Jazz Evening")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("creates an event", async () => {
    const fetchMock = stubApi();
    render(<AdminPanel token="t" />);

    await userEvent.click(await screen.findByRole("button", { name: /new event/i }));
    await userEvent.type(screen.getByLabelText("Event code"), "MUS-01");
    await userEvent.type(screen.getByLabelText("Event name"), "Indie Night");
    await userEvent.type(screen.getByLabelText("Venue"), "Hall");
    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: "2030-05-01T18:00" } });
    await userEvent.type(screen.getByLabelText(/price/i), "500");
    await userEvent.type(screen.getByLabelText(/seats available/i), "100");
    await userEvent.click(screen.getByRole("button", { name: /create event/i }));

    expect(await screen.findByText("Event saved")).toBeInTheDocument();
    const call = sentTo(fetchMock, "/events", "POST")!;
    expect(JSON.parse(call[1].body)).toMatchObject({ code: "MUS-01", ticketPrice: 500, seatsAvailable: 100 });
  });

  it("deletes an event after confirmation", async () => {
    const fetchMock = stubApi();
    vi.stubGlobal("confirm", vi.fn(() => true));
    render(<AdminPanel token="t" />);

    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Event deleted")).toBeInTheDocument();
    expect(sentTo(fetchMock, "/events/1", "DELETE")).toBeDefined();
  });

  it("shows the server's reason when deleting fails", async () => {
    stubApi({ status: 409, error: "Cannot delete an event that has bookings" });
    vi.stubGlobal("confirm", vi.fn(() => true));
    render(<AdminPanel token="t" />);

    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Cannot delete an event that has bookings")).toBeInTheDocument();
  });

  it("adds seats to an event", async () => {
    const fetchMock = stubApi();
    render(<AdminPanel token="t" />);

    await userEvent.type(await screen.findByLabelText("Seats to add to Jazz Evening"), "20");
    await userEvent.click(screen.getByRole("button", { name: "Add seats" }));

    expect(await screen.findByText("Seats added")).toBeInTheDocument();
    expect(JSON.parse(sentTo(fetchMock, "/events/1/add-seats", "POST")![1].body)).toEqual({ seats: 20 });
  });
});


