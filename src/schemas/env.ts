import { z } from "zod";

export const serverEnvSchema = z.object({
  BACKEND_URL: z
    .url({ protocol: /^https?$/, error: "must be an http:// or https:// address" })
    .transform((url) => url.replace(/\/+$/, "")),
  REDIS_URL: z
    .url({ protocol: /^rediss?$/, error: "must be a redis:// or rediss:// address" })
    .optional(),
  REDIS_ENABLED: z.enum(["true", "false"], { error: "must be true or false" }).optional(),
});
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z
    .url({ protocol: /^https?$/, error: "must be an http:// or https:// address" })
    .optional(),
});
export type PublicEnv = z.infer<typeof publicEnvSchema>;
