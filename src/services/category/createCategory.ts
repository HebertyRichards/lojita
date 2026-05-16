import type { Category, CategoryCreate } from "@/types";
import { backendPath } from "@/lib/api";

export async function createCategory(
  data: CategoryCreate,
  accessToken: string
): Promise<Category> {
  const res = await fetch(backendPath("/api/categories"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create category");
  const created: Category = await res.json();
  return created;
}
