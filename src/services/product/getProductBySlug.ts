import type { Product } from "@/types";
import { backendPath } from "@/lib/api";

export async function getProductBySlug(slug: string): Promise<Product> {
  const res = await fetch(backendPath(`/api/products/${slug}`));
  if (!res.ok) throw new Error(`Product not found: ${slug}`);
  const data: Product = await res.json();
  return data;
}
