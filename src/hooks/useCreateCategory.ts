"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCategory } from "@/services/categories";
import type { CategoryCreate } from "@/schemas/category";

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CategoryCreate) => createCategory(data),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}
