import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, it, expect, vi } from "vitest";
import { App } from "./App";

beforeEach(() => localStorage.clear());

describe("App", () => {
  it("shows the login form when logged out", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
  });

  it("lets a logged-in user switch to My Bookings", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response("[]")));
    localStorage.setItem("session", JSON.stringify({
      token: "t", user: { id: 1, name: "Asha", email: "a@x.com", role: "USER" },
    }));
    render(<App />);

    await userEvent.click(screen.getByRole("button", { name: "My Bookings" }));

    expect(await screen.findByRole("heading", { name: "My Bookings" })).toBeInTheDocument();
  });
});
