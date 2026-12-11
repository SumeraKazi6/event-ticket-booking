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

  useEffect(() => { load(); }, [load]);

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
    run(() => editing === "new"
      ? api("/events", { token, body: payload })
      : api(`/events/${(editing as EventItem).id}`, { token, method: "PUT", body: payload }), "Event saved");

  const remove = (event: EventItem) =>
    confirm(`Delete ${event.name}?`) && run(() => api(`/events/${event.id}`, { token, method: "DELETE" }), "Event deleted");

  const addSeats = (event: EventItem) =>
    run(() => api(`/events/${event.id}/add-seats`, { token, body: { seats: Number(seats[event.id]) } }), "Seats added");

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">Manage events</h2>
        <button onClick={() => setEditing("new")} className="rounded-lg bg-brand px-4 py-1.5 text-white">New event</button>
      </div>
      {message && <p role="status" className="mb-4 rounded-lg bg-white p-3">{message}</p>}
      {editing && (
        <EventForm key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? undefined : editing} onSubmit={save} onCancel={() => setEditing(null)} />
      )}
      <ul className="space-y-3">
        {events.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow">
            <div className="flex-1">
              <p className="font-bold">{e.name} <span className="text-xs text-slate-500">({e.code})</span>{new Date(e.dateTime) <= new Date() && <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs">Past</span>}</p>
              <p className="text-sm text-slate-600">{e.venue} | {new Date(e.dateTime).toLocaleString()} | {e.seatsAvailable} seats</p>
            </div>
            <input type="number" min={1} aria-label={`Seats to add to ${e.name}`} value={seats[e.id] ?? ""}
              onChange={(ev) => setSeats({ ...seats, [e.id]: ev.target.value })}
              className="w-20 rounded-lg border border-slate-300 px-2 py-1" />
            <button onClick={() => addSeats(e)} className="text-brand">Add seats</button>
            <button onClick={() => setEditing(e)} className="text-brand">Edit</button>
            <button onClick={() => remove(e)} className="text-red-600">Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

