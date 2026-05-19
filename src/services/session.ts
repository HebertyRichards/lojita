import { sessionUserSchema } from "@/schemas/auth";
import type { SessionUser } from "@/schemas/auth";

export async function fetchSession(): Promise<SessionUser | null> {
  const res = await fetch("/api/auth/session", { credentials: "include" });
  if (!res.ok) return null;
  const data: unknown = await res.json();
  const parsed = sessionUserSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export async function setSession(accessToken: string, refreshToken?: string): Promise<void> {
  await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accessToken, refreshToken }),
  });
}

export async function deleteSession(): Promise<void> {
  await fetch("/api/auth/session", { method: "DELETE" });
}
