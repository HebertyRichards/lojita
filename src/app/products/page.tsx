import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsClient } from "./products-client";
import { getPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = getPageMetadata("/products");

type ProductsPageProps = {
  searchParams: Promise<{
    search?: string;
    categoryId?: string;
    page?: string;
  }>;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  return (
    <Suspense>
      <ProductsClient searchParams={params} />
    </Suspense>
  );
}
