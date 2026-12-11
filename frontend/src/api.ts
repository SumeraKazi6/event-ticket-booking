export type Session = { token: string; user: { id: number; name: string; email: string; role: "USER" | "ADMIN" } };

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

type Options = { method?: string; body?: object; token?: string };

export async function api<T>(path: string, { method, body, token }: Options = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method: method ?? (body ? "POST" : "GET"),
    headers,
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return undefined as T;

  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}
