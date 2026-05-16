"use client";

import { useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/hooks/useCategories";
import { trpc } from "@/trpc/client";

export function AdminCategoriesClient() {
  const { data: categories, isLoading } = useCategories();
  const utils = trpc.useUtils();
  const createCategory = trpc.categories.create.useMutation({
    onSuccess: () => void utils.categories.list.invalidate(),
  });
  const [isPending, startTransition] = useTransition();

  function handleCreate(formData: FormData) {
    const name = formData.get("name");
    if (typeof name !== "string" || !name.trim()) return;
    startTransition(() => {
      createCategory.mutate({ name: name.trim() });
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Categorias</h1>

      <form action={handleCreate} className="flex gap-2 max-w-sm">
        <Input name="name" placeholder="Nome da categoria" required />
        <Button
          type="submit"
          disabled={createCategory.isPending || isPending}
        >
          Criar
        </Button>
      </form>

      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-24 rounded-full" />
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {categories?.map((cat) => (
            <Badge
              key={cat.id}
              variant="secondary"
              className="text-sm py-1 px-3"
            >
              {cat.name}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
