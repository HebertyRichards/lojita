"use client";

import { trpc } from "@/trpc/client";

export function useCategories() {
  return trpc.categories.list.useQuery();
}
