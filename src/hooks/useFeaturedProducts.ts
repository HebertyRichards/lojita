"use client";

import { trpc } from "@/trpc/client";

export function useFeaturedProducts() {
  return trpc.products.featured.useQuery();
}
