import { http } from "./http";
import type {
  ChangePasswordInput,
  LoginInput,
  RecoverPasswordInput,
  RegisterInput,
  TokenResponse,
  User,
} from "@/schemas/auth";

export function login(data: LoginInput): Promise<TokenResponse> {
  return http.post<TokenResponse>("/api/auth/login", data);
}

export function register(data: RegisterInput): Promise<User> {
  return http.post<User>("/api/auth/register", data);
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

// Chamado logo após login — token explícito pois o cookie ainda não foi setado
export function getMe(token: string): Promise<User> {
  return http.get<User>("/api/auth/me", token);
}
