import type { Product, ProductUpdate } from "@/types";
import { backendPath } from "@/lib/api";

export async function updateProduct(
  id: string,
  data: ProductUpdate,
  accessToken: string
): Promise<Product> {
  const res = await fetch(backendPath(`/api/products/${id}`), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update product");
  const updated: Product = await res.json();
  return updated;
}
