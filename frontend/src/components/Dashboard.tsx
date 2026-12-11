
import { FormEvent, useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { EventItem } from "../types";
import { EventCard } from "./EventCard";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-[#E8E0D2] bg-[#FAF8F3] px-3 py-2.5 text-sm text-[#292319] outline-none transition focus:border-[#B08D57] focus:ring-2 focus:ring-[#B08D57]/10";

const labelClass =
  "text-[10px] font-semibold uppercase tracking-wider text-[#756B5D]";

const filters = [
  ["name", "Event name", "text"],
  ["venue", "Venue", "text"],
  ["from", "From", "date"],
  ["to", "To", "date"],
  ["minPrice", "Min price", "number"],
  ["maxPrice", "Max price", "number"],
] as const;

const categories = [
  "ALL",
  "CONCERT",
  "CONFERENCE",
  "SPORTS",
  "THEATRE",
  "OTHER",
];

export function Dashboard({ token }: { token: string }) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState("ALL");

  const load = useCallback(async () => {
    setIsLoading(true);

    try {
      const params = new URLSearchParams(query);

      if (activeCategory !== "ALL") {
        params.set("category", activeCategory);
      }

      const searchQuery = params.toString();

      const result = await api<EventItem[]>(
        searchQuery ? `/events/search?${searchQuery}` : "/events",
        { token }
      );

      setEvents(result);
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [query, activeCategory, token]);

  useEffect(() => {
    load();
  }, [load]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const entries = Array.from(
      new FormData(event.currentTarget).entries()
    ) as [string, string][];

    const params = new URLSearchParams();

    entries.forEach(([key, value]) => {
      if (value.trim()) {
        params.set(key, value.trim());
      }
    });

    setMessage("");
    setQuery(params.toString());
  }

  function clearFilters() {
    setQuery("");
    setActiveCategory("ALL");
    setMessage("");
  }

  async function book(id: number, tickets: number) {
    setMessage("");

    try {
      await api(`/events/${id}/book`, {
        token,
        body: { tickets },
      });

      setMessage("Booking confirmed successfully.");
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F4ED] px-4 py-5 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* PAGE TITLE */}
        <section className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B08D57]">
              YOUR NEXT EXPERIENCE AWAITS
            </p>

            <h1 className="font-serif text-3xl tracking-tight text-[#241B12] sm:text-4xl">
              Discover events<span className="text-[#B08D57]">.</span>
            </h1>

            <p className="mt-1.5 text-sm text-[#8D8374]">
              Find and book experiences worth remembering.
            </p>
          </div>

          <p className="text-xs text-[#8D8374]">
            {isLoading ? "Updating..." : `${events.length} events found`}
          </p>
        </section>

        {/* SEARCH FILTERS */}
        <section className="mb-6 rounded-2xl border border-[#E8E0D2] bg-white p-4 shadow-sm sm:p-5">
          <form onSubmit={search} onReset={clearFilters}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {filters.map(([name, label, type]) => (
                <label key={name} className={labelClass}>
                  {label}
                  <input
                    name={name}
                    type={type}
                    min={type === "number" ? 0 : undefined}
                    placeholder={type === "number" ? "₹ 0" : undefined}
                    className={inputClass}
                  />
                </label>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <label className={`${labelClass} min-w-[160px]`}>
                Category
                <select
                  name="category"
                  defaultValue=""
                  className={inputClass}
                >
                  <option value="">All categories</option>
                  {categories.slice(1).map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex gap-2">
                <button
                  type="reset"
                  className="rounded-lg border border-[#E5DCCB] bg-[#FAF8F3] px-4 py-2.5 text-xs font-semibold text-[#756B5D] transition hover:bg-[#F4EBDD] hover:text-[#6C5433]"
                >
                  Clear
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg border border-[#D6B878] bg-[#F4EBDD] px-5 py-2.5 text-xs font-semibold text-[#6C5433] transition hover:bg-[#D6B878] hover:text-[#241B12] disabled:opacity-60"
                >
                  Search events →
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* CATEGORY TABS */}
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setActiveCategory(category);
                setMessage("");
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-[10px] font-semibold transition ${
                activeCategory === category
                  ? "border-[#D6B878] bg-[#F4EBDD] text-[#6C5433]"
                  : "border-[#E5DCCB] bg-[#FAF8F3] text-[#756B5D] hover:border-[#D6B878] hover:bg-[#F4EBDD]"
              }`}
            >
              {category === "ALL"
                ? "All events"
                : category.charAt(0) + category.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* STATUS MESSAGE */}
        {message && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
              message.toLowerCase().includes("confirmed")
                ? "border-[#D6B878]/40 bg-[#F8F1E3] text-[#71552B]"
                : "border-red-200 bg-red-50 text-red-600"
            }`}
          >
            {message}
          </div>
        )}

        {/* EVENTS */}
        {isLoading && events.length === 0 ? (
          <div className="rounded-xl border border-[#E8E0D2] bg-white py-16 text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#E8E0D2] border-t-[#B08D57]" />
            <p className="text-sm text-[#8D8374]">
              Loading events...
            </p>
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-xl border border-[#E8E0D2] bg-white py-14 text-center">
            <p className="font-serif text-2xl text-[#241B12]">
              No events found
            </p>
            <p className="mt-2 text-sm text-[#8D8374]">
              Try changing your search filters.
            </p>
            <button
              onClick={clearFilters}
              className="mt-4 text-xs font-semibold text-[#8A6937] transition hover:text-[#6C5433] hover:underline"
            >
              View all events
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={(tickets) => book(event.id, tickets)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
