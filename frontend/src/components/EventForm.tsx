import { FormEvent, useState } from "react";
import { EventItem } from "../types";

export type EventPayload = {
  code: string; name: string; venue: string; category: string;
  dateTime: string; ticketPrice: number; seatsAvailable: number;
};

type Props = { initial?: EventItem; onSubmit: (values: EventPayload) => void; onCancel?: () => void };

const CATEGORIES = ["CONCERT", "CONFERENCE", "SPORTS", "THEATRE", "OTHER"];
const box = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1";

// datetime-local inputs expect local time as YYYY-MM-DDTHH:mm.
function toLocalInput(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function EventForm({ initial, onSubmit, onCancel }: Props) {
  const [v, setV] = useState({
    code: initial?.code ?? "", name: initial?.name ?? "", venue: initial?.venue ?? "",
    category: initial?.category ?? "CONCERT",
    dateTime: initial ? toLocalInput(initial.dateTime) : "",
    ticketPrice: String(initial?.ticketPrice ?? ""), seatsAvailable: String(initial?.seatsAvailable ?? ""),
  });

  const field = (key: keyof typeof v, label: string, type = "text") => (
    <label className="text-sm">{label}
      <input className={box} type={type} required min={type === "number" ? 0 : undefined}
        value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} />
    </label>
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit({
      code: v.code, name: v.name, venue: v.venue, category: v.category,
      dateTime: new Date(v.dateTime).toISOString(),
      ticketPrice: Number(v.ticketPrice), seatsAvailable: Number(v.seatsAvailable),
    });
  }

  return (
    <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl bg-white p-5 shadow sm:grid-cols-2">
      {field("code", "Code")}
      {field("name", "Name")}
      {field("venue", "Venue")}
      <label className="text-sm">Category
        <select className={box} value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {field("dateTime", "Date and time", "datetime-local")}
      {field("ticketPrice", "Ticket price", "number")}
      {field("seatsAvailable", "Seats available", "number")}
      <div className="flex items-end gap-3">
        <button className="rounded-lg bg-brand px-4 py-1.5 text-white">Save event</button>
        {onCancel && <button type="button" onClick={onCancel} className="text-brand">Cancel</button>}
      </div>
    </form>
  );
}
