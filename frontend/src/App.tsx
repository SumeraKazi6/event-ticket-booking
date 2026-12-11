import { useState } from "react";
import { Session } from "./api";
import { AdminPanel } from "./components/AdminPanel";
import { AuthForm } from "./components/AuthForm";
import { Dashboard } from "./components/Dashboard";
import { MyBookings } from "./components/MyBookings";

type Tab = "events" | "bookings" | "admin";

export function App() {
  const [session, setSession] = useState<Session | null>(() =>
    JSON.parse(localStorage.getItem("session") ?? "null"),
  );
  const [tab, setTab] = useState<Tab>("events");

  function save(next: Session | null) {
    if (next) localStorage.setItem("session", JSON.stringify(next));
    else localStorage.removeItem("session");
    setTab("events");
    setSession(next);
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <AuthForm onSuccess={save} />
      </main>
    );
  }

  const tabButton = (id: Tab, label: string) => (
    <button onClick={() => setTab(id)}
      className={`rounded-lg px-3 py-1.5 font-medium ${tab === id ? "bg-brand text-white" : "text-brand hover:bg-white"}`}>
      {label}
    </button>
  );

  return (
    <main className="min-h-screen bg-slate-100 p-4">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-6 flex flex-wrap items-center gap-3">
          <span className="mr-4 text-xl font-bold text-brand">TicketHub</span>
          {tabButton("events", "Events")}
          {tabButton("bookings", "My Bookings")}
          {session.user.role === "ADMIN" && tabButton("admin", "Admin")}
          <span className="ml-auto text-sm">Hi, {session.user.name}</span>
          <button className="text-sm text-brand" onClick={() => save(null)}>Log out</button>
        </header>
        {tab === "events" && <Dashboard token={session.token} />}
        {tab === "bookings" && <MyBookings token={session.token} />}
        {tab === "admin" && <AdminPanel token={session.token} />}
      </div>
    </main>
  );
}

