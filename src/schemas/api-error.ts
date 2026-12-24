import { z } from "zod";

export const errorCodeSchema = z.enum([
  "BAD_REQUEST",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "METHOD_NOT_ALLOWED",
  "CONFLICT",
  "VALIDATION_ERROR",
  "TOO_MANY_REQUESTS",
  "INTERNAL_SERVER_ERROR",
  "SERVICE_UNAVAILABLE",
  "INVALID_CREDENTIALS",
  "EMAIL_NOT_VERIFIED",
  "INVALID_VERIFICATION_CODE",
  "ACCESS_EXPIRED",
  "SESSION_ENDED",
  "ALREADY_RENEWED",
  "INVALID_CSRF",
  "EMAIL_IN_USE",
  "INVALID_RECOVERY_LINK",
  "LAST_FOUNDER",
  "NO_ANSWER",
  "UNKNOWN",
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const fieldCodeSchema = z.enum([
  "REQUIRED",
  "TOO_SHORT",
  "TOO_LONG",
  "TOO_SMALL",
  "TOO_LARGE",
  "NOT_ALLOWED",
  "INVALID",
  "WEAK_PASSWORD",
  "INCORRECT",
]);
export type FieldCode = z.infer<typeof fieldCodeSchema>;

export const errorBodySchema = z.object({
  code: errorCodeSchema.catch("UNKNOWN"),
  fields: z.record(z.string(), fieldCodeSchema.catch("INVALID")).catch({}),
  params: z.record(z.string(), z.number()).catch({}),
  requestId: z.string().optional().catch(undefined),
});
export type ErrorBody = z.infer<typeof errorBodySchema>;
