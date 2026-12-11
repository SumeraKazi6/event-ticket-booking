export type Session = { token: string; user: { id: number; name: string; email: string; role: "USER" | "ADMIN" } };

export async function api<T>(_path: string, _options: { body?: object; token?: string } = {}): Promise<T> {
  throw new Error("Not implemented");
}
