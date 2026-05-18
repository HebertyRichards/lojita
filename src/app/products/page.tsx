import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsClient } from "./products-client";
import { getPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = getPageMetadata("/products");

export default function ProductsPage() {
  return (
    <Suspense>
      <ProductsClient />
    </Suspense>
  );
}
