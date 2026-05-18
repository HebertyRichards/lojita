"use client";

import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/services/products";
import type { ProductQueryParams } from "@/schemas/product";

export function useProducts(params: ProductQueryParams = {}) {
  return useQuery({
    queryKey: ["products", "list", params],
    queryFn: () => getProducts(params),
  });
}
