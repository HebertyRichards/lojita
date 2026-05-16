"use client";

import { Suspense } from "react";
import { ProductSearch } from "@/components/products/ProductSearch";
import { FeaturedProducts } from "@/components/products/FeaturedProducts";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFeaturedProducts } from "@/hooks/useFeaturedProducts";

const MOCK_BANNERS = [
  {
    id: "1",
    title: "Oferta Especial",
    subtitle: "Até 50% de desconto em produtos selecionados",
  },
  {
    id: "2",
    title: "Novidades",
    subtitle: "Confira as últimas novidades da nossa loja",
  },
  {
    id: "3",
    title: "Frete Grátis",
    subtitle: "Em compras acima de R$ 150,00",
  },
] as const;

function FeaturedProductsSection() {
  const { data: products, isLoading } = useFeaturedProducts();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-80 rounded-lg" />
        ))}
      </div>
    );
  }

  return <FeaturedProducts products={products ?? []} />;
}

export function HomeClient() {
  return (
    <div className="container mx-auto px-4 py-8 space-y-12">
      <section className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Bem-vindo à Loja</h1>
        <p className="text-muted-foreground text-lg">
          Encontre os melhores produtos com os melhores preços
        </p>
        <Suspense>
          <ProductSearch />
        </Suspense>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MOCK_BANNERS.map((banner) => (
          <Card key={banner.id} className="bg-primary text-primary-foreground">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg">{banner.title}</h3>
              <p className="text-sm opacity-90 mt-1">{banner.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <FeaturedProductsSection />
    </div>
  );
}
