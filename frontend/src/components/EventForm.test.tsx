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

    await userEvent.type(screen.getByLabelText("Code"), "MUS-01");
    await userEvent.type(screen.getByLabelText("Name"), "Indie Night");
    await userEvent.type(screen.getByLabelText("Venue"), "Hall");
    await userEvent.selectOptions(screen.getByLabelText("Category"), "SPORTS");
    fireEvent.change(screen.getByLabelText("Date and time"), { target: { value: "2030-05-01T18:00" } });
    await userEvent.type(screen.getByLabelText("Ticket price"), "500");
    await userEvent.type(screen.getByLabelText("Seats available"), "100");
    await userEvent.click(screen.getByRole("button", { name: "Save event" }));

    expect(onSubmit).toHaveBeenCalledWith({
      code: "MUS-01", name: "Indie Night", venue: "Hall", category: "SPORTS",
      dateTime: new Date("2030-05-01T18:00").toISOString(), ticketPrice: 500, seatsAvailable: 100,
    });
  });

  it("is prefilled when editing", async () => {
    const onSubmit = vi.fn();
    render(<EventForm initial={event} onSubmit={onSubmit} />);
    expect(screen.getByLabelText("Name")).toHaveValue("Jazz Evening");

    await userEvent.clear(screen.getByLabelText("Name"));
    await userEvent.type(screen.getByLabelText("Name"), "Renamed");
    await userEvent.click(screen.getByRole("button", { name: "Save event" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Renamed", ticketPrice: 500, seatsAvailable: 10 }),
    );
  });
});
