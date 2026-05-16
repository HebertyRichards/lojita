"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTransition } from "react";

export function ProductSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    const search = formData.get("search");
    const query =
      typeof search === "string" && search.trim()
        ? `?search=${encodeURIComponent(search.trim())}`
        : "";
    startTransition(() => {
      router.push(`/products${query}`);
    });
  }

  return (
    <form action={handleSubmit} className="flex gap-2 max-w-lg mx-auto">
      <Input
        name="search"
        placeholder="Buscar produtos..."
        defaultValue={searchParams.get("search") ?? ""}
        className="flex-1"
      />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Buscando..." : "Buscar"}
      </Button>
    </form>
  );
}
