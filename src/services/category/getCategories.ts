import type { Category } from "@/types";
import { backendPath } from "@/lib/api";

export async function getCategories(): Promise<Category[]> {
  const res = await fetch(backendPath("/api/categories"));
  if (!res.ok) throw new Error("Failed to fetch categories");
  const data: Category[] = await res.json();
  return data;
}
