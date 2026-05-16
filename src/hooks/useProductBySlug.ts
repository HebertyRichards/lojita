"use client";

import { trpc } from "@/trpc/client";

export function useProductBySlug(slug: string) {
  return trpc.products.bySlug.useQuery({ slug });
}
