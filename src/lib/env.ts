import type { z } from "zod";
import { publicEnvSchema, serverEnvSchema, type PublicEnv, type ServerEnv } from "@/schemas/env";

type RawEnv = Record<string, string | undefined>;

function readEnv<Schema extends z.ZodType>(schema: Schema, raw: RawEnv): z.infer<Schema> {
  const filled = Object.fromEntries(Object.entries(raw).filter(([, value]) => value));
  const result = schema.safeParse(filled);
  if (result.success) return result.data;

  const problems = result.error.issues.map((issue) => {
    const name = issue.path.join(".");
    return `- ${name}: ${name in filled ? issue.message : "is missing"}`;
  });
  throw new Error(`Invalid environment variables\n${problems.join("\n")}`);
}

let serverEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  serverEnv ??= readEnv(serverEnvSchema, process.env);
  return serverEnv;
}

export function getPublicEnv(): PublicEnv {
  return readEnv(publicEnvSchema, { NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL });
}
