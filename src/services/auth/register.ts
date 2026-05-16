import type { RegisterInput, User } from "@/types";
import { backendPath } from "@/lib/api";

export async function register(data: RegisterInput): Promise<User> {
  const res = await fetch(backendPath("/api/auth/register"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Registration failed");
  const user: User = await res.json();
  return user;
}
