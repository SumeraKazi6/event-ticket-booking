import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { EventForm } from "./EventForm";

const event = {
  id: 1, code: "A1", name: "Jazz Evening", venue: "Town Hall", category: "CONCERT",
  dateTime: "2030-01-01T18:00:00Z", ticketPrice: 500, seatsAvailable: 10,
};

describe("EventForm", () => {
  it("submits the entered details", async () => {
    const onSubmit = vi.fn();
    render(<EventForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText("Event code"), "MUS-01");
    await userEvent.type(screen.getByLabelText("Event name"), "Indie Night");
    await userEvent.type(screen.getByLabelText("Venue"), "Hall");
    await userEvent.selectOptions(screen.getByLabelText(/category/i), "SPORTS");
    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: "2030-05-01T18:00" } });
    await userEvent.type(screen.getByLabelText(/price/i), "500");
    await userEvent.type(screen.getByLabelText(/seats available/i), "100");
    await userEvent.click(screen.getByRole("button", { name: /create event/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      code: "MUS-01", name: "Indie Night", venue: "Hall", category: "SPORTS",
      dateTime: new Date("2030-05-01T18:00").toISOString(), ticketPrice: 500, seatsAvailable: 100,
    });
  });

  it("is prefilled when editing", async () => {
    const onSubmit = vi.fn();
    render(<EventForm initial={event} onSubmit={onSubmit} />);
    expect(screen.getByLabelText("Event name")).toHaveValue("Jazz Evening");

    await userEvent.clear(screen.getByLabelText("Event name"));
    await userEvent.type(screen.getByLabelText("Event name"), "Renamed");
    await userEvent.click(screen.getByRole("button", { name: /save/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Renamed", ticketPrice: 500, seatsAvailable: 10 }),
    );
  });
});


