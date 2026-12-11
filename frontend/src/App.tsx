
import { useState } from "react";
import { Session } from "./api";
import { AdminPanel } from "./components/AdminPanel";
import { AuthForm } from "./components/AuthForm";
import { Dashboard } from "./components/Dashboard";
import { MyBookings } from "./components/MyBookings";

type Tab = "events" | "bookings" | "admin";

export function App() {
  const [session, setSession] = useState<Session | null>(() =>
    JSON.parse(localStorage.getItem("session") ?? "null")
  );

  const [tab, setTab] = useState<Tab>("events");

  function save(next: Session | null) {
    if (next) {
      localStorage.setItem("session", JSON.stringify(next));
    } else {
      localStorage.removeItem("session");
    }

    setTab("events");
    setSession(next);
  }

  function navigateTo(nextTab: Tab) {
    setTab(nextTab);
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F4ED] p-4">
        <AuthForm onSuccess={save} />
      </main>
    );
  }

  const tabButton = (id: Tab, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => navigateTo(id)}
      aria-pressed={tab === id}
      className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-all duration-200 ${
        tab === id
          ? "border-[#D6B878]/50 bg-[#F4EBDD] text-[#6C5433] shadow-sm"
          : "border-transparent text-[#756B5D] hover:border-[#E8E0D2] hover:bg-[#FAF8F3] hover:text-[#241B12]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <main className="min-h-screen bg-[#F7F4ED] p-4 sm:px-7 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">

        {/* NAVBAR */}
        <header className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-[#E8E0D2] bg-[#FAF8F3] px-4 py-3 shadow-sm sm:px-5">

          {/* BRAND */}
          <div className="mr-3 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#241B12] text-lg text-[#D6B878]">
              ✦
            </div>

            <span className="text-sm font-bold tracking-[0.16em] text-[#241B12]">
              TICKETHUB
            </span>
          </div>

          {/* NAVIGATION */}
          <nav className="flex flex-wrap items-center gap-1">
            {tabButton("events", "Events")}
            {tabButton("bookings", "My Bookings")}

            {session.user.role === "ADMIN" &&
              tabButton("admin", "Admin")}
          </nav>

          {/* USER ACTIONS */}
          <div className="ml-auto flex items-center gap-3 border-l border-[#E8E0D2] pl-3 sm:pl-5">
            <span className="hidden text-xs text-[#756B5D] sm:block">
              Welcome,{" "}
              <span className="font-semibold text-[#241B12]">
                {session.user.name}
              </span>
            </span>

            <button
              type="button"
              onClick={() => save(null)}
              className="rounded-lg border border-[#D6B878]/50 bg-[#F4EBDD] px-3 py-2 text-xs font-semibold text-[#6C5433] transition hover:bg-[#D6B878] hover:text-[#241B12]"
            >
              Log out
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        {tab === "events" && (
          <Dashboard token={session.token} />
        )}

        {tab === "bookings" && (
          <MyBookings token={session.token} />
        )}

        {tab === "admin" && (
          <AdminPanel token={session.token} />
        )}

      </div>
    </main>
  );
}
