import { useState } from "react";
import { EventItem } from "../types";

export function EventCard({ event, onBook }: { event: EventItem; onBook: (tickets: number) => void }) {
  const [tickets, setTickets] = useState("1");
  const soldOut = event.seatsAvailable === 0;
  const started = new Date(event.dateTime) <= new Date();
  const disabled = soldOut || started;

  return (
    <article className="flex flex-col rounded-2xl bg-white p-5 shadow transition hover:shadow-lg">
      <span className="text-xs font-semibold text-brand">{event.category}</span>
      <h2 className="text-lg font-bold">{event.name}</h2>
      <p className="text-sm text-slate-600">{event.venue} | {new Date(event.dateTime).toLocaleString()}</p>
      <p className="my-3 font-semibold">{"\u20B9"}{event.ticketPrice} | {event.seatsAvailable} seats left</p>
      <div className="mt-auto flex gap-2">
        <input type="number" min={1} max={event.seatsAvailable} value={tickets} disabled={disabled}
          aria-label={`Tickets for ${event.name}`} onChange={(e) => setTickets(e.target.value)}
          className="w-20 rounded-lg border border-slate-300 px-2" />
        <button disabled={disabled} onClick={() => onBook(Number(tickets))}
          className="flex-1 rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-dark disabled:bg-slate-300">
          {soldOut ? "Sold out" : started ? "Started" : "Book"}
        </button>
      </div>
    </article>
  );
}
