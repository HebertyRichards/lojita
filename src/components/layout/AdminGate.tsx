"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { entersAdmin } from "@/lib/roles";
import { useAuthContext } from "@/providers/auth";

/** Shows the admin only after the API says who is asking (BR-109). Hiding protects nothing by
 * itself: the API refuses every admin request from anyone else. */
export function AdminGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { account, status, isChecking, checkAgain } = useAuthContext();
  const mayEnter = account !== null && entersAdmin(account.role);
  const mustLeave = status === "success" && !mayEnter;

  useEffect(() => {
    if (mustLeave) router.replace("/");
  }, [mustLeave, router]);

  if (mayEnter) return children;

  if (status === "error") {
    return (
      <div role="alert" className="container-page py-16 text-center space-y-4">
        <p className="text-sm text-muted-foreground">
          Não conseguimos confirmar quem está entrando. Confira sua conexão e tente de novo.
        </p>
        <Button onClick={checkAgain} disabled={isChecking}>
          {isChecking ? "Tentando..." : "Tentar de novo"}
        </Button>
      </div>
    );
  }

  return (
    <div role="status" aria-label="Carregando" className="container-page py-8 space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
