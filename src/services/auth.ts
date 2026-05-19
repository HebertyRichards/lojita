import { http } from "./http";
import type {
  ChangePasswordInput,
  LoginInput,
  RecoverPasswordInput,
  RegisterInput,
  TokenResponse,
} from "@/schemas/auth";

export function login(data: LoginInput): Promise<TokenResponse> {
  return http.post<TokenResponse>("/api/auth/login", data);
}

export function register(data: RegisterInput): Promise<{ message: string }> {
  return http.post<{ message: string }>("/api/auth/register", data);
}

export function logout(): Promise<void> {
  return http.post<void>("/api/auth/logout", {});
}

export function recoverPassword(data: RecoverPasswordInput): Promise<void> {
  return http.post<void>("/api/auth/recover-password", data);
}

export function resetPassword(token: string, newPassword: string): Promise<void> {
  return http.post<void>("/api/auth/reset-password", {
    token,
    new_password: newPassword,
  });
}

export function changePassword(data: ChangePasswordInput): Promise<void> {
  return http.put<void>("/api/auth/change-password", {
    current_password: data.currentPassword,
    new_password: data.newPassword,
  });
}
