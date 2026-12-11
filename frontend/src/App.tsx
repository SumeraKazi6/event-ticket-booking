import { useState } from "react";
import { Session } from "./api";
import { AuthForm } from "./components/AuthForm";

export function App() {
  const [session, setSession] = useState<Session | null>(() =>
    JSON.parse(localStorage.getItem("session") ?? "null"),
  );

  function save(next: Session | null) {
    if (next) localStorage.setItem("session", JSON.stringify(next));
    else localStorage.removeItem("session");
    setSession(next);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      {session ? (
        <div className="text-center">
          <p className="text-xl">Welcome, {session.user.name}</p>
          <button className="mt-3 text-brand" onClick={() => save(null)}>Log out</button>
        </div>
      ) : (
        <AuthForm onSuccess={save} />
      )}
    </main>
  );
}
