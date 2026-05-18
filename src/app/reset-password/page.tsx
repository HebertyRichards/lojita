"use client";

import { useTransition, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { resetPasswordSchema } from "@/schemas/auth";
import { resetPassword } from "@/services/auth";
import type { ResetPasswordInput } from "@/schemas/auth";

export default function ResetPasswordPage() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") ?? "";

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, newPassword: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <main className="container mx-auto px-4 py-16 max-w-sm text-center">
        <p className="text-destructive">Link inválido ou expirado.</p>
        <Button className="mt-4" onClick={() => router.push("/")}>
          Voltar para a loja
        </Button>
      </main>
    );
  }

  if (success) {
    return (
      <main className="container mx-auto px-4 py-16 max-w-sm text-center space-y-4">
        <h1 className="text-xl font-semibold">Senha redefinida!</h1>
        <p className="text-muted-foreground text-sm">
          Você já pode entrar com sua nova senha.
        </p>
        <Button onClick={() => router.push("/")}>Ir para a loja</Button>
      </main>
    );
  }

  function onSubmit({ newPassword }: ResetPasswordInput) {
    setError(null);
    startTransition(async () => {
      try {
        await resetPassword(token, newPassword);
        setSuccess(true);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Token inválido ou expirado. Solicite um novo link."
        );
      }
    });
  }

  return (
    <main className="container mx-auto px-4 py-16 max-w-sm">
      <h1 className="text-xl font-semibold mb-6">Redefinir senha</h1>
      <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="newPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nova senha</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="new-password" {...field} />
              </FormControl>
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
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? "Salvando..." : "Redefinir senha"}
        </Button>
      </Form>
    </main>
  );
}
