"use client";

import { useAuthContext } from "@/providers/auth";
import { setSession, deleteSession } from "@/services/session";

export function useTokenManager() {
  const { invalidate, clearCache } = useAuthContext();

  async function persistAuth(accessToken: string, refreshToken?: string): Promise<void> {
    await setSession(accessToken, refreshToken);
    await invalidate();
  }

  async function clearSession(): Promise<void> {
    await deleteSession();
    clearCache();
  }

  return { persistAuth, clearSession };
}
