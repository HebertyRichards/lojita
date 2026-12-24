"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormError,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useResetPassword } from "@/hooks/useAuth";
import { useSingleSubmit } from "@/hooks/useSingleSubmit";
import { showFormError } from "@/lib/form-errors";
import { resetPasswordSchema, type ResetPasswordInput } from "@/schemas/auth";

function watchHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The code comes after the "#", the part of an address that browsers never send to a server. */
function readToken(): string {
  return new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
}

export function ResetPasswordClient() {
  const token = useSyncExternalStore(watchHash, readToken, () => null);

  return (
    <div className="container mx-auto px-4 py-16 max-w-sm">
      <h1 className="text-xl font-semibold mb-6">Redefinir senha</h1>
      {token === "" && (
        <>
          <p className="text-sm text-destructive">
            Este link está incompleto. Abra de novo o link do e-mail ou peça outro em “Esqueci
            minha senha”.
          </p>
          <BackToStore />
        </>
      )}
      {token && <ResetPasswordForm key={token} token={token} />}
    </div>
  );
}

function ResetPasswordForm({ token }: { token: string }) {
  const resetPassword = useResetPassword(token);
  const [success, setSuccess] = useState(false);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const { submit, isSubmitting } = useSingleSubmit(async (data: ResetPasswordInput) => {
    try {
      await resetPassword.mutateAsync(data);
      setSuccess(true);
    } catch (error) {
      showFormError(form, error, ["password"]);
    }
  });

  if (success) {
    return (
      <>
        <p role="status" className="text-sm text-muted-foreground">
          Senha redefinida. Agora entre com a nova senha.
        </p>
        <BackToStore />
      </>
    );
  }

  return (
    <Form form={form} onSubmit={submit} className="space-y-4">
      <FormField
        control={form.control}
        name="password"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nova senha</FormLabel>
            <FormControl>
              <Input type="password" autoComplete="new-password" {...field} />
            </FormControl>
            <FormDescription>
              8 ou mais caracteres, com letra maiúscula, letra minúscula, número e caractere especial.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="confirmPassword"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Confirmar senha</FormLabel>
            <FormControl>
              <Input type="password" autoComplete="new-password" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormError />
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Salvando..." : "Redefinir senha"}
      </Button>
    </Form>
  );
}

function BackToStore() {
  const router = useRouter();
  return (
    <Button className="mt-4 w-full" onClick={() => router.push("/")}>
      Ir para a loja
    </Button>
  );
}
