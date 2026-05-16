import type { Product, ProductCreate } from "@/types";
import { backendPath } from "@/lib/api";

export async function createProduct(
  data: ProductCreate,
  accessToken: string
): Promise<Product> {
  const res = await fetch(backendPath("/api/products"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create product");
  const created: Product = await res.json();
  return created;
}
