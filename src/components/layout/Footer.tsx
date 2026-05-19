import Link from "next/link";

const LINKS = {
  loja: [
    { href: "/products", label: "Todos os Produtos" },
  ],
  conta: [
    { href: "#", label: "Entrar" },
    { href: "#", label: "Criar Conta" },
  ],
} as const;

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border mt-auto">
      <div className="container-page py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-3">
            <p className="font-bold text-lg text-foreground">Loja</p>
            <p className="text-sm text-foreground-muted leading-relaxed max-w-xs">
              Os melhores produtos com os melhores preços. Qualidade e confiança em cada compra.
            </p>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-foreground-subtle">
              Loja
            </p>
            <ul className="space-y-2">
              {LINKS.loja.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-foreground-muted hover:text-foreground transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-foreground-subtle">
              Conta
            </p>
            <ul className="space-y-2">
              {LINKS.conta.map(({ href, label }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm text-foreground-muted hover:text-foreground transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="divider mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-foreground-subtle">
            © {YEAR} Loja. Todos os direitos reservados.
          </p>
          <p className="text-xs text-foreground-subtle">
            Feito com Next.js + FastAPI
          </p>
        </div>
      </div>
    </footer>
  );
}
