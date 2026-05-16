import type { Metadata } from "next";
import { AdminCategoriesClient } from "./categories-client";
import { getPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = getPageMetadata("/admin/categories");

export default async function AdminCategoriesPage() {
  return <AdminCategoriesClient />;
}
