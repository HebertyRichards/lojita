"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, User, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AuthModal } from "./AuthModal";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { useAuthContext } from "@/providers/auth";
import { useLogout } from "@/hooks/useAuth";
import { useSingleSubmit } from "@/hooks/useSingleSubmit";
import { errorMessage } from "@/lib/error-messages";
import { entersAdmin } from "@/lib/roles";

const NAV_LINKS = [
  { href: "/products", label: "Produtos" },
] as const;

export function Header() {
  const { account, status } = useAuthContext();
  const logout = useLogout();
  const [authOpen, setAuthOpen] = useState(false);
  const [changePwOpen, setChangePwOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const showsAdmin = account !== null && entersAdmin(account.role);

  const { submit: signOut, isSubmitting: isSigningOut } = useSingleSubmit(async () => {
    try {
      await logout.mutateAsync();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  return (
    <>
      <header className="sticky top-0 z-50 bg-surface border-b border-border">
        <div className="container-page h-16 flex items-center justify-between gap-6">
          <Link href="/" className="font-bold text-xl tracking-tight text-foreground shrink-0">
            Loja
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-foreground-muted hover:text-foreground transition-colors"
              >
                {label}
              </Link>
            ))}
            {showsAdmin && (
              <Link
                href="/admin"
                className="text-foreground-muted hover:text-foreground transition-colors"
              >
                Admin
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-2">
            {account && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden md:flex items-center gap-2 text-foreground-muted hover:text-foreground"
                  onClick={() => setChangePwOpen(true)}
                >
                  <User className="h-4 w-4" />
                  <span className="max-w-[120px] truncate">{account.name}</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={signOut}
                  disabled={isSigningOut}
                  className="hidden md:flex"
                >
                  {isSigningOut ? "Saindo..." : "Sair"}
                </Button>
              </>
            )}
            {!account && status !== "pending" && (
              <Button
                size="sm"
                className="hidden md:flex gradient-primary border-0 hover:opacity-90 transition-opacity"
                onClick={() => setAuthOpen(true)}
              >
                Entrar
              </Button>
            )}
            <Button variant="ghost" size="icon" className="text-foreground-muted hover:text-foreground">
              <ShoppingBag className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-foreground-muted hover:text-foreground"
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        {mobileOpen && (
          <div className="md:hidden bg-surface border-t border-border py-4">
            <nav className="container-page flex flex-col gap-3 text-sm">
              {NAV_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-foreground-muted hover:text-foreground py-1 transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {label}
                </Link>
              ))}
              {showsAdmin && (
                <Link
                  href="/admin"
                  className="text-foreground-muted hover:text-foreground py-1 transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  Admin
                </Link>
              )}
              <div className="divider my-1" />
              {account ? (
                <>
                  <button
                    className="text-left text-foreground-muted hover:text-foreground py-1 transition-colors"
                    onClick={() => { setChangePwOpen(true); setMobileOpen(false); }}
                  >
                    {account.name} — Alterar senha
                  </button>
                  <button
                    className="text-left text-destructive hover:opacity-80 py-1 transition-opacity"
                    onClick={signOut}
                    disabled={isSigningOut}
                  >
                    {isSigningOut ? "Saindo..." : "Sair"}
                  </button>
                </>
              ) : (
                <button
                  className="text-left text-primary hover:opacity-80 py-1 transition-opacity"
                  onClick={() => { setAuthOpen(true); setMobileOpen(false); }}
                >
                  Entrar / Criar conta
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <ChangePasswordModal open={changePwOpen} onClose={() => setChangePwOpen(false)} />
    </>
  );
}
