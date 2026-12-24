import { getServerEnv } from "@/lib/env";

export function backendPath(path: string): string {
  if (typeof window === "undefined") {
    return `${getServerEnv().BACKEND_URL}${path}`;
  }
  return `/api/backend${path}`;
}
