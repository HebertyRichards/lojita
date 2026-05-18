import { http } from "./http";
import type {
  Product,
  ProductCreate,
  ProductUpdate,
  ProductListResponse,
  ProductQueryParams,
} from "@/schemas/product";

export async function getProducts(params: ProductQueryParams): Promise<ProductListResponse> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  if (params.search) q.set("search", params.search);
  if (params.categoryId) q.set("category_id", params.categoryId);
  return http.get<ProductListResponse>(`/api/products?${q.toString()}`);
}

export function getFeaturedProducts(): Promise<Product[]> {
  return http.get<Product[]>("/api/products/featured");
}

export function getProductBySlug(slug: string): Promise<Product> {
  return http.get<Product>(`/api/products/${slug}`);
}

export function createProduct(data: ProductCreate): Promise<Product> {
  return http.post<Product>("/api/products", data);
}

export function updateProduct(id: string, data: ProductUpdate): Promise<Product> {
  return http.put<Product>(`/api/products/${id}`, data);
}

export function deleteProduct(id: string): Promise<void> {
  return http.delete(`/api/products/${id}`);
}
