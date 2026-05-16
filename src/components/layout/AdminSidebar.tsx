"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Produtos" },
  { href: "/admin/categories", label: "Categorias" },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 border-r min-h-screen p-4">
      <p className="text-xs font-semibold text-muted-foreground uppercase mb-4">
        Admin
      </p>
      <nav className="flex flex-col gap-1">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "px-3 py-2 rounded-md text-sm transition-colors hover:bg-muted",
              pathname === href && "bg-muted font-medium"
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
