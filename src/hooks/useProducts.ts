"use client";

import { trpc } from "@/trpc/client";
import type { ProductQueryParams } from "@/types";

export function useProducts(params: ProductQueryParams) {
  return trpc.products.list.useQuery(params);
}
