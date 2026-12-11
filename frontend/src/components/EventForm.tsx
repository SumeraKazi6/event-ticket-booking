
import { FormEvent, useState } from "react";
import { EventItem } from "../types";

export type EventPayload = {
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
};

type Props = {
  initial?: EventItem;
  onSubmit: (values: EventPayload) => void;
  onCancel?: () => void;
};

const CATEGORIES = ["CONCERT", "CONFERENCE", "SPORTS", "THEATRE", "OTHER"];

const box =
  "mt-1.5 w-full rounded-lg border border-[#E5DCCB] bg-[#FAF8F3] px-3 py-2.5 text-sm text-[#292319] outline-none transition placeholder:text-[#A69B89] focus:border-[#B08D57] focus:ring-2 focus:ring-[#B08D57]/10";

const labelClass =
  "text-[10px] font-semibold uppercase tracking-wider text-[#756B5D]";

// datetime-local inputs expect local time as YYYY-MM-DDTHH:mm.
function toLocalInput(iso: string) {
  const date = new Date(iso);
  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 16);
}

export function EventForm({ initial, onSubmit, onCancel }: Props) {
  const [v, setV] = useState({
    code: initial?.code ?? "",
    name: initial?.name ?? "",
    venue: initial?.venue ?? "",
    category: initial?.category ?? "CONCERT",
    dateTime: initial ? toLocalInput(initial.dateTime) : "",
    ticketPrice: String(initial?.ticketPrice ?? ""),
    seatsAvailable: String(initial?.seatsAvailable ?? ""),
  });

  const field = (key: keyof typeof v, label: string, type = "text") => (
    <label className={labelClass}>
      {label}
      <input
        className={box}
        type={type}
        required
        min={type === "number" ? 0 : undefined}
        value={v[key]}
        onChange={(e) => setV({ ...v, [key]: e.target.value })}
      />
    </label>
  );

  function submit(event: FormEvent) {
    event.preventDefault();

    onSubmit({
      code: v.code,
      name: v.name,
      venue: v.venue,
      category: v.category,
      dateTime: new Date(v.dateTime).toISOString(),
      ticketPrice: Number(v.ticketPrice),
      seatsAvailable: Number(v.seatsAvailable),
    });
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-2xl border border-[#E8E0D2] bg-[#FAF8F3] p-5 shadow-sm sm:grid-cols-2"
    >
      {/* FORM HEADING */}
      <div className="sm:col-span-2 mb-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B08D57]">
          EVENT MANAGEMENT
        </p>

        <h3 className="mt-1 font-serif text-2xl text-[#241B12]">
          {initial ? "Edit event" : "Create new event"}
          <span className="text-[#B08D57]">.</span>
        </h3>

        <p className="mt-1 text-xs text-[#8D8374]">
          Enter the details below to manage your event.
        </p>
      </div>

      {field("code", "Event code")}
      {field("name", "Event name")}
      {field("venue", "Venue")}

      <label className={labelClass}>
        Category
        <select
          className={box}
          value={v.category}
          onChange={(e) =>
            setV({ ...v, category: e.target.value })
          }
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      {field("dateTime", "Date and time", "datetime-local")}
      {field("ticketPrice", "Ticket price (₹)", "number")}
      {field("seatsAvailable", "Seats available", "number")}

      {/* FORM ACTIONS */}
      <div className="flex flex-wrap items-end gap-3 sm:col-span-2 pt-2">

        <button
          type="submit"
          className="rounded-lg border border-[#D6B878] bg-[#F4EBDD] px-5 py-2.5 text-xs font-bold text-[#6C5433] transition hover:bg-[#D6B878] hover:text-[#241B12]"
        >
          {initial ? "Save changes →" : "Create event →"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#E5DCCB] bg-white px-5 py-2.5 text-xs font-semibold text-[#756B5D] transition hover:bg-[#F4EBDD] hover:text-[#6C5433]"
          >
            Cancel
          </button>
        )}

      </div>
    </form>
  );
}
