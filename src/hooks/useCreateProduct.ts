"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProduct } from "@/services/products";
import type { ProductCreate } from "@/schemas/product";

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProductCreate) => createProduct(data),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["products"] }),
  });
}
