import type { Metadata } from "next";
import { AdminDashboardClient } from "./dashboard-client";
import { getPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = getPageMetadata("/admin");

export default async function AdminPage() {
  return <AdminDashboardClient />;
}
