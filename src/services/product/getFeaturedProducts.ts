import type { Product } from "@/types";
import { backendPath } from "@/lib/api";

export async function getFeaturedProducts(): Promise<Product[]> {
  const res = await fetch(backendPath("/api/products/featured"));
  if (!res.ok) throw new Error("Failed to fetch featured products");
  const data: Product[] = await res.json();
  return data;
}
