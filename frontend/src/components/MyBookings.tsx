import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { BookingItem } from "../types";

export function MyBookings({ token }: { token: string }) {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      setBookings(await api<BookingItem[]>("/bookings/me", { token }));
    } catch (err) {
      setMessage((err as Error).message);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function cancel(id: number) {
    try {
      await api(`/bookings/${id}/cancel`, { token, method: "POST" });
      setMessage("Booking cancelled");
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <section>
      <h2 className="mb-4 text-xl font-bold">My Bookings</h2>
      {message && <p role="status" className="mb-4 rounded-lg bg-white p-3">{message}</p>}
      {bookings.length === 0 && <p>You have no bookings yet.</p>}
      <ul className="space-y-3">
        {bookings.map((b) => {
          const canCancel = b.status === "CONFIRMED" && new Date(b.event.dateTime) > new Date();
          return (
            <li key={b.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow">
              <div className="flex-1">
                <p className="font-bold">{b.event.name}</p>
                <p className="text-sm text-slate-600">
                  {b.event.venue} | {new Date(b.event.dateTime).toLocaleString()}
                </p>
                <p className="text-sm">{b.tickets} ticket(s) | Total {"\u20B9"}{b.totalPrice}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                b.status === "CONFIRMED" ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-600"}`}>
                {b.status}
              </span>
              {canCancel && (
                <button onClick={() => cancel(b.id)} className="rounded-lg border border-red-300 px-3 py-1 text-red-600 hover:bg-red-50">
                  Cancel
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
