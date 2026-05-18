"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthModal } from "./AuthModal";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { useAuthContext } from "@/providers/auth";
import { useLogout } from "@/hooks/useAuth";

export function Header() {
  const { user } = useAuthContext();
  const logout = useLogout();
  const [authOpen, setAuthOpen] = useState(false);
  const [changePwOpen, setChangePwOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl">
          Loja
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          <Link href="/products" className="hover:text-primary transition-colors">
            Produtos
          </Link>

          {user?.role === "ADMIN" && (
            <Link href="/admin" className="hover:text-primary transition-colors">
              Admin
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground">{user.name}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setChangePwOpen(true)}
              >
                Alterar senha
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
              >
                {logout.isPending ? "Saindo..." : "Sair"}
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={() => setAuthOpen(true)}>
              Entrar
            </Button>
          )}
        </nav>
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <ChangePasswordModal open={changePwOpen} onClose={() => setChangePwOpen(false)} />
    </header>
  );
}
