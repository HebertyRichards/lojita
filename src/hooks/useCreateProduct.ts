"use client";

import { trpc } from "@/trpc/client";

export function useCreateProduct() {
  const utils = trpc.useUtils();
  return trpc.products.create.useMutation({
    onSuccess: () => {
      void utils.products.list.invalidate();
      void utils.products.featured.invalidate();
    },
  });
}
