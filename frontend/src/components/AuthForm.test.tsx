import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { api } from "../api";
import { AuthForm } from "./AuthForm";

const reply = (body: object, status = 200) => new Response(JSON.stringify(body), { status });
const session = { token: "abc", user: { id: 1, name: "Asha", email: "a@x.com", role: "USER" } };

async function fillAndSubmit(button: string) {
  await userEvent.type(screen.getByLabelText("Email address"), "a@x.com");
  await userEvent.type(screen.getByLabelText("Password"), "Secret123!");
  await userEvent.click(screen.getByRole("button", { name: new RegExp(button, "i") }));
}

describe("api", () => {
  it("sends the token and returns the data", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reply({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await api("/events", { token: "abc" })).toEqual({ ok: true });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer abc");
  });

  it("throws the server's error message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply({ error: "Nope" }, 400)));

    await expect(api("/events")).rejects.toThrow("Nope");
  });
});

describe("AuthForm", () => {
  it("logs the user in", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(session)));
    const onSuccess = vi.fn();
    render(<AuthForm onSuccess={onSuccess} />);

    await fillAndSubmit("Log in");

    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(session));
  });

  it("shows a login error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply({ error: "Invalid email or password" }, 401)));
    render(<AuthForm onSuccess={vi.fn()} />);

    await fillAndSubmit("Log in");

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
  });

  it("registers and then logs in", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(reply({}, 201)).mockResolvedValueOnce(reply(session));
    vi.stubGlobal("fetch", fetchMock);
    const onSuccess = vi.fn();
    render(<AuthForm onSuccess={onSuccess} />);

    await userEvent.click(screen.getByRole("button", { name: "New here? Register" }));
    await userEvent.type(screen.getByLabelText("Full name"), "Asha");
    await fillAndSubmit("Create account");

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(session));
  });
});


