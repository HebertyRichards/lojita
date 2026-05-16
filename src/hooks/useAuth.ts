"use client";

import { trpc } from "@/trpc/client";

export function useLogin() {
  return trpc.auth.login.useMutation();
}

export function useRegister() {
  return trpc.auth.register.useMutation();
}

export function useLogout() {
  return trpc.auth.logout.useMutation();
}
