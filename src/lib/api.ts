function appOrigin(): string {
  if (typeof window !== "undefined") return "";
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export function backendPath(path: string): string {
  return `${appOrigin()}/api/backend${path}`;
}
