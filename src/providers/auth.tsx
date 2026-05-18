"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchSession } from "@/services/session";
import type { SessionUser } from "@/schemas/auth";

type AuthContextValue = {
  user: SessionUser | null;
  loading: boolean;
  invalidate: () => Promise<void>;
  clearCache: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const sessionQuery = useQuery({
    queryKey: ["auth-user"],
    queryFn: () => fetchSession(),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });

  async function invalidate() {
    await queryClient.invalidateQueries({ queryKey: ["auth-user"] });
  }

  function clearCache() {
    queryClient.clear();
  }

  return (
    <AuthContext.Provider
      value={{
        user: sessionQuery.data ?? null,
        loading: sessionQuery.isLoading,
        invalidate,
        clearCache,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used inside AuthProvider");
  return ctx;
}
