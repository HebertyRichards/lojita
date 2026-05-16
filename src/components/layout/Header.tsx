import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl">
          Loja
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link
            href="/products"
            className="hover:text-primary transition-colors"
          >
            Produtos
          </Link>
          <Link href="/admin" className="hover:text-primary transition-colors">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
