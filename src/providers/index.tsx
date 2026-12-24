"use client";

import { Suspense, useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { LoginNotice } from "@/components/layout/LoginNotice";
import { Toaster } from "@/components/ui/sonner";
import { createQueryClient } from "@/lib/query-client";
import { AuthProvider } from "./auth";

type Props = { children: ReactNode };

export function Providers({ children }: Props) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}
        {/* usePathname asks for it on a route with a parameter, such as the product page. */}
        <Suspense>
          <LoginNotice />
        </Suspense>
      </AuthProvider>
      <Toaster theme="dark" />
    </QueryClientProvider>
  );
}
