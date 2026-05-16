import type { Metadata } from "next";
import { AdminProductsClient } from "./products-client";
import { getPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = getPageMetadata("/admin/products");

export default async function AdminProductsPage() {
  return <AdminProductsClient />;
}
