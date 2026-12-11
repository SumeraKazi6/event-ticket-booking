
import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { EventItem } from "../types";
import { EventForm, EventPayload } from "./EventForm";

export function AdminPanel({ token }: { token: string }) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<EventItem | "new" | null>(null);
  const [seats, setSeats] = useState<Record<number, string>>({});

  const load = useCallback(async () => {
    try {
      setEvents(await api<EventItem[]>("/events/all", { token }));
    } catch (err) {
      setMessage((err as Error).message);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  // Runs an API action, then shows its success or error message and reloads the list.
  async function run(action: () => Promise<unknown>, success: string) {
    try {
      await action();
      setMessage(success);
      setEditing(null);
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  const save = (payload: EventPayload) =>
    run(
      () =>
        editing === "new"
          ? api("/events", { token, body: payload })
          : api(`/events/${(editing as EventItem).id}`, {
              token,
              method: "PUT",
              body: payload,
            }),
      "Event saved"
    );

  const remove = (event: EventItem) =>
    confirm(`Delete ${event.name}?`) &&
    run(
      () =>
        api(`/events/${event.id}`, {
          token,
          method: "DELETE",
        }),
      "Event deleted"
    );

  const addSeats = (event: EventItem) =>
    run(
      () =>
        api(`/events/${event.id}/add-seats`, {
          token,
          body: { seats: Number(seats[event.id]) },
        }),
      "Seats added"
    );

  return (
    <section className="min-h-screen">

      {/* HEADER */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B08D57]">
            TICKETHUB MANAGEMENT
          </p>

          <h2 className="font-serif text-3xl text-[#241B12]">
            Manage events<span className="text-[#B08D57]">.</span>
          </h2>

          <p className="mt-1 text-sm text-[#8D8374]">
            Create, update and manage your events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing("new")}
          className="rounded-lg border border-[#B08D57] bg-[#241B12] px-5 py-2.5 text-xs font-bold text-[#F4EBDD] shadow-sm transition hover:border-[#D6B878] hover:bg-[#B08D57] hover:text-[#241B12]"
        >
          + New event
        </button>
      </div>

      {/* STATUS MESSAGE */}
      {message && (
        <p
          role="status"
          aria-live="polite"
          className={`mb-5 rounded-lg border px-4 py-3 text-sm ${
            ["Event saved", "Event deleted", "Seats added"].includes(message)
              ? "border-[#D6B878]/40 bg-[#F4EBDD] text-[#71552B]"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          {message}
        </p>
      )}

      {/* EVENT FORM */}
      {editing && (
        <div className="mb-6 rounded-2xl border border-[#E8E0D2] bg-[#FAF8F3] p-5 shadow-sm sm:p-6">
          <EventForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? undefined : editing}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {/* EVENT LIST HEADER */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-serif text-xl text-[#241B12]">
          Your events
        </h3>

        <span className="text-xs text-[#8D8374]">
          {events.length} events
        </span>
      </div>

      {/* EVENT LIST */}
      {events.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E0D2] bg-[#FAF8F3] py-12 text-center">
          <p className="font-serif text-xl text-[#241B12]">
            No events available
          </p>

          <p className="mt-2 text-sm text-[#8D8374]">
            Create your first event to get started.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {events.map((e) => {
            const past = new Date(e.dateTime) <= new Date();

            return (
              <li
                key={e.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#E8E0D2] bg-[#FAF8F3] p-4 shadow-sm transition hover:border-[#D6B878] hover:shadow-md sm:p-5"
              >
                {/* EVENT DETAILS */}
                <div className="min-w-[180px] flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <p className="font-serif text-lg font-semibold text-[#241B12]">
                      {e.name}
                    </p>

                    <span className="text-[10px] text-[#9A8C78]">
                      ({e.code})
                    </span>

                    {past && (
                      <span className="rounded-full border border-[#D6B878]/50 bg-[#F4EBDD] px-2 py-0.5 text-[10px] font-semibold text-[#8A6937]">
                        Past
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[#756B5D]">
                    {e.venue}
                  </p>

                  <p className="mt-1 text-xs text-[#8D8374]">
                    {new Date(e.dateTime).toLocaleString()}
                  </p>

                  <p className="mt-2 text-xs font-semibold text-[#8A6937]">
                    {e.seatsAvailable} seats available
                  </p>
                </div>

                {/* ADD SEATS */}
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    aria-label={`Seats to add to ${e.name}`}
                    placeholder="Seats"
                    value={seats[e.id] ?? ""}
                    onChange={(ev) =>
                      setSeats({
                        ...seats,
                        [e.id]: ev.target.value,
                      })
                    }
                    className="w-20 rounded-lg border border-[#E8E0D2] bg-white px-2 py-2 text-sm text-[#292319] outline-none transition placeholder:text-[#A69A88] focus:border-[#B08D57] focus:ring-2 focus:ring-[#B08D57]/10"
                  />

                  <button
                    type="button"
                    onClick={() => addSeats(e)}
                    disabled={!seats[e.id] || Number(seats[e.id]) < 1}
                    className="rounded-lg border border-[#D6B878]/50 bg-[#F4EBDD] px-3 py-2 text-xs font-semibold text-[#6C5433] transition hover:border-[#B08D57] hover:bg-[#D6B878] hover:text-[#241B12] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Add seats
                  </button>
                </div>

                {/* ACTION BUTTONS */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(e)}
                    className="rounded-lg border border-[#D6B878]/50 bg-white px-3 py-2 text-xs font-semibold text-[#6C5433] transition hover:border-[#B08D57] hover:bg-[#F4EBDD]"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => remove(e)}
                    className="rounded-lg border border-[#E8D7D2] bg-[#FBF5F2] px-3 py-2 text-xs font-semibold text-[#A45D50] transition hover:border-[#C98B7E] hover:bg-[#F3E4DF]"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
