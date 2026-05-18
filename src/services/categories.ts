import { http } from "./http";
import type { Category, CategoryCreate } from "@/schemas/category";

export function getCategories(): Promise<Category[]> {
  return http.get<Category[]>("/api/categories");
}

export function createCategory(data: CategoryCreate): Promise<Category> {
  return http.post<Category>("/api/categories", data);
}
