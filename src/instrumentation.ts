export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { getPublicEnv, getServerEnv } = await import("@/lib/env");
  getServerEnv();
  getPublicEnv();
}
