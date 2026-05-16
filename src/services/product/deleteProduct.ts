import { backendPath } from "@/lib/api";

export async function deleteProduct(
  id: string,
  accessToken: string
): Promise<void> {
  const res = await fetch(backendPath(`/api/products/${id}`), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error("Failed to delete product");
}
