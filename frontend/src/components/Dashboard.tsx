import { FormEvent, useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { EventItem } from "../types";
import { EventCard } from "./EventCard";

const box = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1";
const filters = [
  ["name", "Name", "text"], ["venue", "Venue", "text"], ["from", "From", "date"],
  ["to", "To", "date"], ["minPrice", "Min price", "number"], ["maxPrice", "Max price", "number"],
];

export function Dashboard({ token }: { token: string }) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      setEvents(await api<EventItem[]>(query ? `/events/search?${query}` : "/events", { token }));
    } catch (err) {
      setMessage((err as Error).message);
    }
  }, [query, token]);

  useEffect(() => { load(); }, [load]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const entries = Array.from(new FormData(event.currentTarget).entries()) as [string, string][];
    setMessage("");
    setQuery(new URLSearchParams(entries.filter(([, value]) => value)).toString());
  }

  async function book(id: number, tickets: number) {
    try {
      await api(`/events/${id}/book`, { token, body: { tickets } });
      setMessage("Booking confirmed");
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <section>
      <form onSubmit={search} onReset={() => setQuery("")} className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {filters.map(([name, label, type]) => (
          <label key={name} className="text-sm">{label}<input name={name} type={type} className={box} /></label>
        ))}
        <label className="text-sm">Category
          <select name="category" className={box}>
            <option value="">All</option>
            {["CONCERT", "CONFERENCE", "SPORTS", "THEATRE", "OTHER"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <div className="flex items-end gap-3">
          <button className="rounded-lg bg-brand px-4 py-1.5 text-white">Search</button>
          <button type="reset" className="text-brand">Clear</button>
        </div>
      </form>
      {message && <p role="status" className="mb-4 rounded-lg bg-white p-3">{message}</p>}
      {events.length === 0 && <p>No upcoming events found.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((e) => <EventCard key={e.id} event={e} onBook={(n) => book(e.id, n)} />)}
      </div>
    </section>
  );
}
