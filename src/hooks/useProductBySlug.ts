"use client";

import { useQuery } from "@tanstack/react-query";
import { getProductBySlug } from "@/services/products";

export function useProductBySlug(slug: string) {
  return useQuery({
    queryKey: ["products", "slug", slug],
    queryFn: () => getProductBySlug(slug),
  });
}
