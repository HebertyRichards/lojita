"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useChangePassword } from "@/hooks/useAuth";
import { useSingleSubmit } from "@/hooks/useSingleSubmit";
import { showFormError } from "@/lib/form-errors";
import { changePasswordSchema } from "@/schemas/auth";
import type { ChangePasswordInput } from "@/schemas/auth";

type Props = { open: boolean; onClose: () => void };

export function ChangePasswordModal({ open, onClose }: Props) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Alterar senha</DialogTitle>
        </DialogHeader>
        {/* It leaves the page with the window, and what was typed goes with it. */}
        <ChangePasswordForm onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordForm({ onClose }: { onClose: () => void }) {
  const changePassword = useChangePassword();
  const [success, setSuccess] = useState(false);

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const { submit, isSubmitting } = useSingleSubmit(async (data: ChangePasswordInput) => {
    try {
      await changePassword.mutateAsync(data);
      setSuccess(true);
    } catch (error) {
      showFormError(form, error, ["currentPassword", "newPassword"]);
    }
  });

  if (success) {
    return (
      <div className="space-y-4 pt-2 text-center">
        <p className="text-sm text-muted-foreground">
          Senha alterada. Seus outros aparelhos precisam entrar de novo.
        </p>
        <Button onClick={onClose} className="w-full">
          Fechar
        </Button>
      </div>
    );
  }

  return (
    <Form form={form} onSubmit={submit} className="space-y-4 pt-2">
      <FormField
        control={form.control}
        name="currentPassword"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Senha atual</FormLabel>
            <FormControl>
              <Input type="password" autoComplete="current-password" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="newPassword"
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
            <FormLabel>Confirmar nova senha</FormLabel>
            <FormControl>
              <Input type="password" autoComplete="new-password" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormError />
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Salvando..." : "Alterar senha"}
      </Button>
    </Form>
  );
}
