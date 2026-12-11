import { FormEvent, useState } from "react";
import { api, Session } from "../api";

const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-2 focus:outline-brand";

export function AuthForm({ onSuccess }: { onSuccess: (session: Session) => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const field = (key: keyof typeof form, label: string, type: string) => (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input className={input} type={type} required value={form[key]}
        minLength={isRegister && key === "password" ? 8 : undefined}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      if (isRegister) await api("/auth/register", { body: form });
      const { email, password } = form;
      onSuccess(await api<Session>("/auth/login", { body: { email, password } }));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-brand">TicketHub</h1>
      {isRegister && field("name", "Name", "text")}
      {field("email", "Email", "email")}
      {field("password", "Password", "password")}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-dark">
        {isRegister ? "Create account" : "Log in"}
      </button>
      <button type="button" className="w-full text-sm text-brand" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? "Have an account? Sign in" : "New here? Register"}
      </button>
    </form>
  );
}
