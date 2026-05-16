import type { ProductListResponse, ProductQueryParams } from "@/types";
import { backendPath } from "@/lib/api";

export async function getProducts(
  params: ProductQueryParams
): Promise<ProductListResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.categoryId) query.set("category_id", params.categoryId);

  const res = await fetch(`${backendPath("/api/products")}?${query.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch products");
  const data: ProductListResponse = await res.json();
  return data;
}
