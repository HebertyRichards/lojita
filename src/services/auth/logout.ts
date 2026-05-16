import { backendPath } from "@/lib/api";

export async function logout(accessToken: string): Promise<void> {
  await fetch(backendPath("/api/auth/logout"), {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
