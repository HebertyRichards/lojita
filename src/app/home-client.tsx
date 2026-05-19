"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Tag, Truck, ShieldCheck } from "lucide-react";
import { ProductSearch } from "@/components/products/ProductSearch";
import { FeaturedProducts } from "@/components/products/FeaturedProducts";
import { Skeleton } from "@/components/ui/skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFeaturedProducts } from "@/hooks/useFeaturedProducts";

const PERKS = [
  {
    icon: Tag,
    title: "Oferta Especial",
    description: "Até 50% de desconto em produtos selecionados",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Truck,
    title: "Frete Grátis",
    description: "Em compras acima de R$ 150,00",
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    icon: ShieldCheck,
    title: "Compra Segura",
    description: "Pagamento protegido e garantido",
    color: "text-info",
    bg: "bg-info/10",
  },
] as const;

function FeaturedProductsSection() {
  const { data: products, isLoading } = useFeaturedProducts();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-80 rounded-lg bg-surface-raised" />
        ))}
      </div>
    );
  }

  return <FeaturedProducts products={products ?? []} />;
}

export function HomeClient() {
  return (
    <div className="space-y-20 pb-20">
      <section className="relative overflow-hidden bg-surface">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[400px] rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="container-page relative py-24 md:py-32 text-center space-y-8">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-xs font-medium px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Novidades disponíveis
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight max-w-3xl mx-auto">
            Os melhores produtos,{" "}
            <span className="text-gradient">os melhores preços</span>
          </h1>

          <p className="text-foreground-muted text-lg max-w-xl mx-auto">
            Descubra nossa coleção cuidadosamente selecionada com qualidade garantida e entrega rápida.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/products"
              className={cn(buttonVariants({ size: "lg" }), "gradient-primary border-0 hover:opacity-90 transition-opacity")}
            >
              Ver produtos <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/products"
              className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
            >
              Explorar categorias
            </Link>
          </div>

          <div className="max-w-lg mx-auto pt-4">
            <Suspense>
              <ProductSearch />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="container-page">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PERKS.map(({ icon: Icon, title, description, color, bg }) => (
            <div
              key={title}
              className="bg-surface-raised border border-border rounded-xl p-6 flex items-start gap-4"
            >
              <div className={`${bg} rounded-lg p-2.5 shrink-0`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-foreground">{title}</h3>
                <p className="text-xs text-foreground-muted mt-0.5">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
              Selecionados
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">Em Destaque</h2>
          </div>
          <Link
            href="/products"
            className={cn(buttonVariants({ variant: "ghost" }), "text-foreground-muted hover:text-foreground")}
          >
            Ver todos <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <FeaturedProductsSection />
      </section>
    </div>
  );
}
