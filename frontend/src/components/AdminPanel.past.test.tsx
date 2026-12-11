import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { AdminPanel } from "./AdminPanel";

const pastEvent = {
  id: 2, code: "OLD1", name: "Old Show", venue: "Hall", category: "THEATRE",
  dateTime: "2020-01-01T18:00:00Z", ticketPrice: 300, seatsAvailable: 0,
};

describe("AdminPanel past events", () => {
  it("loads every event, including past ones, and marks them", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify([pastEvent])));
    vi.stubGlobal("fetch", fetchMock);
    render(<AdminPanel token="t" />);

    expect(await screen.findByText("Old Show")).toBeInTheDocument();
    expect(screen.getByText("Past")).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toContain("/events/all");
  });
});
