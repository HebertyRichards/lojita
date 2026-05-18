"use client";

import { useQuery } from "@tanstack/react-query";
import { getFeaturedProducts } from "@/services/products";

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ["products", "featured"],
    queryFn: getFeaturedProducts,
  });
}
