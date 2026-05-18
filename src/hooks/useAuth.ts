"use client";

import { useMutation } from "@tanstack/react-query";
import { login, register, logout, changePassword } from "@/services/auth";
import { useTokenManager } from "./useTokenManager";
import type { ChangePasswordInput, LoginInput, RegisterInput } from "@/schemas/auth";

export function useLogin() {
  const { persistAuth } = useTokenManager();
  return useMutation({
    mutationFn: async (data: LoginInput) => {
      const { accessToken } = await login(data);
      await persistAuth(accessToken);
    },
  });
}

export function useRegister() {
  const { persistAuth } = useTokenManager();
  return useMutation({
    mutationFn: async (data: RegisterInput) => {
      await register(data);
      const { accessToken } = await login({
        email: data.email,
        password: data.password,
      });
      await persistAuth(accessToken);
    },
  });
}

export function useLogout() {
  const { clearSession } = useTokenManager();
  return useMutation({
    mutationFn: async () => {
      await logout();
      await clearSession();
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordInput) => changePassword(data),
  });
}
