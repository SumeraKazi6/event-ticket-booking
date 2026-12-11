
import { useState } from "react";
import { EventItem } from "../types";

export function EventCard({
  event,
  onBook,
}: {
  event: EventItem;
  onBook: (tickets: number) => void;
}) {
  const [tickets, setTickets] = useState("1");

  const soldOut = event.seatsAvailable === 0;
  const started = new Date(event.dateTime) <= new Date();
  const disabled = soldOut || started;

  return (
    <article className="group flex flex-col rounded-2xl border border-[#E8E0D2] bg-[#FAF8F3] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D6B878] hover:shadow-md">

      {/* CATEGORY */}
      <div className="mb-3">
        <span className="inline-flex rounded-full border border-[#D6B878]/40 bg-[#F4EBDD] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8A6937]">
          {event.category}
        </span>
      </div>

      {/* EVENT NAME */}
      <h2 className="font-serif text-xl font-semibold text-[#241B12] transition-colors group-hover:text-[#8A6937]">
        {event.name}
      </h2>

      {/* EVENT DETAILS */}
      <div className="mt-3 space-y-2 text-sm text-[#756B5D]">

        <p className="flex items-start gap-2">
          <span className="text-[#B08D57]">⌖</span>
          {event.venue}
        </p>

        <p className="flex items-start gap-2">
          <span className="text-[#B08D57]">◷</span>
          {new Date(event.dateTime).toLocaleString()}
        </p>

      </div>

      {/* PRICE AND SEATS */}
      <div className="my-4 flex items-center justify-between border-y border-[#E8E0D2] py-3">

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D8374]">
            Ticket price
          </p>

          <p className="mt-1 text-lg font-bold text-[#8A6937]">
            {"\u20B9"}{event.ticketPrice}
          </p>
        </div>

        <div className="text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D8374]">
            Availability
          </p>

          <p className="mt-1 text-sm font-semibold text-[#514333]">
            {event.seatsAvailable} seats left
          </p>
        </div>

      </div>

      {/* BOOKING ACTIONS */}
      <div className="mt-auto flex items-center gap-2">

        <input
          type="number"
          min={1}
          max={event.seatsAvailable}
          value={tickets}
          disabled={disabled}
          aria-label={`Tickets for ${event.name}`}
          onChange={(e) => setTickets(e.target.value)}
          className="w-20 rounded-lg border border-[#E5DCCB] bg-white px-2 py-2.5 text-sm text-[#292319] outline-none transition focus:border-[#B08D57] focus:ring-2 focus:ring-[#B08D57]/10 disabled:bg-[#F4EBDD] disabled:text-[#A69B89]"
        />

        <button
          disabled={disabled}
          onClick={() => onBook(Number(tickets))}
          className="flex-1 rounded-lg border border-[#D6B878] bg-[#F4EBDD] py-2.5 text-xs font-bold text-[#6C5433] transition-all duration-200 hover:bg-[#D6B878] hover:text-[#241B12] disabled:cursor-not-allowed disabled:border-[#E8E0D2] disabled:bg-[#EEEAE1] disabled:text-[#A69B89]"
        >
          {soldOut ? "Sold out" : started ? "Event started" : "Book tickets →"}
        </button>

      </div>

    </article>
  );
}
