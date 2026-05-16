"use client";

import { Suspense } from "react";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductSearch } from "@/components/products/ProductSearch";
import { Skeleton } from "@/components/ui/skeleton";
import { useProducts } from "@/hooks/useProducts";

type ProductsClientProps = {
  searchParams: { search?: string; categoryId?: string; page?: string };
};

function ProductsContent({ searchParams }: ProductsClientProps) {
  const { data, isLoading } = useProducts({
    search: searchParams.search,
    categoryId: searchParams.categoryId,
    page: searchParams.page ? Number(searchParams.page) : 1,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-80 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <>
      <ProductGrid products={data?.items ?? []} />
      {data && (
        <p className="text-center text-sm text-muted-foreground mt-4">
          {data.total} produto{data.total !== 1 ? "s" : ""} encontrado
          {data.total !== 1 ? "s" : ""}
        </p>
      )}
    </>
  );
}

export function ProductsClient({ searchParams }: ProductsClientProps) {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Produtos</h1>
        <Suspense>
          <ProductSearch />
        </Suspense>
      </div>
      <ProductsContent searchParams={searchParams} />
    </div>
  );
}
