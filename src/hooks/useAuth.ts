"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { forgetSession, SESSION_KEY } from "@/lib/query-client";
import { useAuthContext } from "@/providers/auth";
import type { ChangePasswordInput, ResetPasswordInput, Session } from "@/schemas/auth";
import {
  changePassword,
  login,
  logout,
  recoverPassword,
  register,
  resendVerification,
  resetPassword,
  verifyEmail,
} from "@/services/auth";

function useStartSession() {
  const queryClient = useQueryClient();
  return async (session: Session) => {
    // A check that left before the sign-in would answer "visitor" after it.
    await queryClient.cancelQueries({ queryKey: SESSION_KEY });
    queryClient.setQueryData(SESSION_KEY, session);
  };
}

export function useLogin() {
  return useMutation({ mutationFn: login, onSuccess: useStartSession() });
}

export function useRegister() {
  return useMutation({ mutationFn: register });
}

export function useVerifyEmail() {
  return useMutation({ mutationFn: verifyEmail, onSuccess: useStartSession() });
}

export function useResendVerification() {
  return useMutation({ mutationFn: resendVerification });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { csrfToken } = useAuthContext();
  return useMutation({
    mutationFn: () => logout(csrfToken),
    onSuccess: () => forgetSession(queryClient),
  });
}

export function useRecoverPassword() {
  return useMutation({ mutationFn: recoverPassword });
}

export function useResetPassword(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ResetPasswordInput) => resetPassword(token, data),
    // It ended every session, and this device may have been signed in.
    onSuccess: () => forgetSession(queryClient),
  });
}

export function useChangePassword() {
  const { csrfToken } = useAuthContext();
  return useMutation({
    mutationFn: (data: ChangePasswordInput) => changePassword(data, csrfToken),
    meta: { showsOwnError: true },
  });
}
