import type { LoginInput, TokenResponse } from "@/types";
import { backendPath } from "@/lib/api";

export async function login(data: LoginInput): Promise<TokenResponse> {
  const res = await fetch(backendPath("/api/auth/login"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Login failed");
  const token: TokenResponse = await res.json();
  return token;
}
