export function backendPath(path: string): string {
  if (typeof window === "undefined") {
    return `${process.env.BACKEND_URL ?? "http://localhost:8000"}${path}`;
  }
  return `/api/backend${path}`;
}
