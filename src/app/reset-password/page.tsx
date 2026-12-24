import type { Metadata } from "next";
import { ResetPasswordClient } from "./reset-password-client";
import { getPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = getPageMetadata("/reset-password");

export default async function ResetPasswordPage() {
  return <ResetPasswordClient />;
}
