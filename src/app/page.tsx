import type { Metadata } from "next";
import { HomeClient } from "./home-client";
import { getPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = getPageMetadata("/");

export default async function HomePage() {
  return <HomeClient />;
}
