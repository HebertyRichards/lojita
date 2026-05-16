"use client";

import { trpc } from "@/trpc/client";

export function useUpdateProduct() {
  const utils = trpc.useUtils();
  return trpc.products.update.useMutation({
    onSuccess: () => {
      void utils.products.list.invalidate();
      void utils.products.featured.invalidate();
    },
  });
}
