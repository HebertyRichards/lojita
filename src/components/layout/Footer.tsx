export function Footer() {
  return (
    <footer className="border-t mt-auto py-8">
      <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Loja. Todos os direitos reservados.
      </div>
    </footer>
  );
}
