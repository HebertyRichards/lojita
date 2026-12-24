"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { SESSION_KEY } from "@/lib/query-client";
import { fetchSession } from "@/services/auth";
import type { AuthContextValue } from "@/types/auth";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, status, isFetching, refetch } = useQuery({
    queryKey: SESSION_KEY,
    queryFn: fetchSession,
    staleTime: 1000 * 60 * 10,
  });
  const checkAgain = useCallback(() => void refetch(), [refetch]);
  // A check that failed counts as signed out, even with an older answer at hand.
  const session = status === "success" ? data : null;

  return (
    <AuthContext.Provider
      value={{
        account: session?.account ?? null,
        csrfToken: session?.csrfToken ?? "",
        status,
        isChecking: isFetching,
        checkAgain,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuthContext must be used inside AuthProvider");
  return context;
}
