"use client";

import { trpc } from "@/trpc/client";

export function useDeleteProduct() {
  const utils = trpc.useUtils();
  return trpc.products.delete.useMutation({
    onSuccess: () => {
      void utils.products.list.invalidate();
    },
  });
}
