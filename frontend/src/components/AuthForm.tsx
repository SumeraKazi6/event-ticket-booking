
import { FormEvent, useState } from "react";
import { api, Session } from "../api";

export function AuthForm({
  onSuccess,
}: {
  onSuccess: (session: Session) => void;
}) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (isRegister) {
        await api("/auth/register", { body: form });
      }

      const { email, password } = form;

      const session = await api<Session>("/auth/login", {
        body: { email, password },
      });

      onSuccess(session);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#e8e3da] bg-[#faf9f6] px-4 py-3.5 text-sm text-[#292821] placeholder:text-[#aaa69d] outline-none transition-all duration-300 focus:border-[#ad8954] focus:bg-white focus:ring-4 focus:ring-[#ad8954]/10";

  const labelClass =
    "block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#716d63]";

  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#e9e3d9] bg-white shadow-[0_30px_90px_rgba(45,38,26,0.12)]">

      <div className="grid min-h-[600px] md:grid-cols-2">

        {/* LEFT: LUXURY BRAND PANEL */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#25271f] p-10 text-white md:flex lg:p-14">

          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_15%,rgba(185,147,91,0.22),transparent_55%)]" />

          <div className="absolute -right-24 top-24 h-80 w-80 rounded-full border border-[#b99a6b]/20" />
          <div className="absolute -right-12 top-36 h-56 w-56 rounded-full border border-[#b99a6b]/20" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#b99a6b]/50 text-[#d6b982]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-5 w-5"
                >
                  <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
                </svg>
              </div>

              <span className="text-lg font-semibold tracking-[0.12em]">
                TICKETHUB
              </span>
            </div>
          </div>

          <div className="relative z-10 max-w-sm">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#c5a675]">
              Experiences worth remembering
            </p>

            <h2 className="font-serif text-5xl leading-[1.15] tracking-tight lg:text-6xl">
              Every moment
              <br />
              deserves a
              <br />
              <span className="italic text-[#c5a675]">grand entrance.</span>
            </h2>

            <div className="my-8 h-px w-16 bg-[#b99a6b]" />

            <p className="max-w-xs text-sm leading-7 text-[#c5c2b8]">
              Discover extraordinary experiences, explore unforgettable
              events and make every occasion count.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6">
            <span className="text-[10px] tracking-[0.2em] text-[#aaa69b]">
              DISCOVER · EXPERIENCE · REMEMBER
            </span>
            <span className="text-sm text-[#c5a675]">✦</span>
          </div>
        </div>

        {/* RIGHT: AUTHENTICATION */}
        <div className="flex flex-col justify-center bg-white px-7 py-12 sm:px-12 lg:px-16">

          {/* Mobile brand */}
          <div className="mb-10 flex items-center gap-3 md:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#25271f] text-[#d6b982]">
              ✦
            </div>
            <span className="font-semibold tracking-[0.14em] text-[#25271f]">
              TICKETHUB
            </span>
          </div>

          <div className="mb-9">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#ad8954]">
              {isRegister ? "YOUR JOURNEY STARTS HERE" : "WELCOME BACK"}
            </p>

            <h1 className="font-serif text-4xl tracking-tight text-[#292821] sm:text-[42px]">
              {isRegister ? "Create your account." : "Good to see you."}
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#89857b]">
              {isRegister
                ? "Join us and discover experiences worth remembering."
                : "Sign in to continue exploring extraordinary experiences."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-5">

            {isRegister && (
              <label className={labelClass}>
                Full name
                <input
                  className={inputClass}
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                />
              </label>
            )}

            <label className={labelClass}>
              Email address
              <input
                className={inputClass}
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </label>

            <label className={labelClass}>
              Password
              <input
                className={inputClass}
                type="password"
                placeholder="Enter your password"
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
                minLength={isRegister ? 8 : undefined}
                required
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
              />
            </label>

            {isRegister && (
              <p className="text-xs text-[#989287]">
                Your password must contain at least 8 characters.
              </p>
            )}

            {error && (
              <p
                role="alert"
                aria-live="polite"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#292b23] px-6 py-4 text-sm font-semibold tracking-wide text-white shadow-lg shadow-[#292b23]/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ad8954] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Log in"}

              {!isLoading && (
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              )}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#eeeae3]" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#aaa69d]">
              OR
            </span>
            <div className="h-px flex-1 bg-[#eeeae3]" />
          </div>

          <p className="text-center text-sm text-[#89857b]">
            {isRegister
              ? "Already have an account?"
              : "New to TicketHub?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
              className="ml-2 font-semibold text-[#ad8954] transition-colors hover:text-[#292b23]"
            >
              {isRegister
                ? "Have an account? Sign in"
                : "New here? Register"}
            </button>
          </p>

          <p className="mt-12 text-center text-[10px] tracking-wide text-[#aaa69d]">
            © {new Date().getFullYear()} TICKETHUB. ALL RIGHTS RESERVED.
          </p>
        </div>
      </div>
    </div>
  );
}
