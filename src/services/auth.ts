import { http } from "./http";
import { ApiError } from "@/lib/api-error";
import {
  sessionSchema,
  type ChangePasswordInput,
  type LoginInput,
  type RecoverPasswordInput,
  type RegisterInput,
  type ResetPasswordInput,
  type Session,
  type VerificationCodeInput,
} from "@/schemas/auth";

/** The API writes this cookie next to the login ones, which the page cannot read. */
const LOGIN_MARK = "signed_in=1";

/** A visitor has nothing to ask about, so no request leaves and nothing is refused. A refusal here
 * is a login that ended, and src/lib/query-client.ts tells the person. */
export async function fetchSession(): Promise<Session | null> {
  if (!document.cookie.split("; ").includes(LOGIN_MARK)) return null;
  return sessionSchema.parse(await http.get<unknown>("/api/auth/session"));
}

export async function login({ email, password }: LoginInput): Promise<Session> {
  return sessionSchema.parse(await http.post<unknown>("/api/auth/login", { email, password }));
}

/** It does not sign in: the account works only after the email is confirmed. */
export function register({ name, email, password }: RegisterInput): Promise<void> {
  return http.post<void>("/api/auth/register", { name, email, password });
}

export async function verifyEmail({
  email,
  password,
  code,
}: LoginInput & VerificationCodeInput): Promise<Session> {
  return sessionSchema.parse(
    await http.post<unknown>("/api/auth/verify-email", { email, password, code }),
  );
}

export function resendVerification(email: string): Promise<void> {
  return http.post<void>("/api/auth/resend-verification", { email });
}

export async function logout(csrfToken: string): Promise<void> {
  try {
    await http.post<void>("/api/auth/logout", undefined, csrfToken);
  } catch (error) {
    if (!(error instanceof ApiError && error.isSignedOut)) throw error;
  }
}

export function recoverPassword({ email }: RecoverPasswordInput): Promise<void> {
  return http.post<void>("/api/auth/recover-password", { email });
}

export function resetPassword(token: string, { password }: ResetPasswordInput): Promise<void> {
  return http.post<void>("/api/auth/reset-password", { token, password });
}

export function changePassword(
  { currentPassword, newPassword }: ChangePasswordInput,
  csrfToken: string,
): Promise<void> {
  return http.put<void>("/api/auth/change-password", { currentPassword, newPassword }, csrfToken);
}
