"use client";

import { useReducer, useTransition, useState } from "react";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useLogin, useRegister } from "@/hooks/useAuth";
import {
  loginSchema,
  registerSchema,
  recoverPasswordSchema,
} from "@/schemas/auth";
import { recoverPassword } from "@/services/auth";
import type { LoginInput, RegisterInput, RecoverPasswordInput } from "@/schemas/auth";

type Step = "login" | "register" | "forgot-email" | "forgot-success";

type State = { step: Step };

type Action =
  | { type: "TAB_LOGIN" }
  | { type: "TAB_REGISTER" }
  | { type: "FORGOT_START" }
  | { type: "EMAIL_SENT" }
  | { type: "BACK" }
  | { type: "CLOSE" };

const INITIAL: State = { step: "login" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "TAB_LOGIN":    return { step: "login" };
    case "TAB_REGISTER": return { step: "register" };
    case "FORGOT_START": return { step: "forgot-email" };
    case "EMAIL_SENT":   return { step: "forgot-success" };
    case "BACK":         return { step: "login" };
    case "CLOSE":        return INITIAL;
  }
}

const TITLES: Record<Step, string> = {
  login:           "Entrar",
  register:        "Criar conta",
  "forgot-email":  "Recuperar senha",
  "forgot-success": "E-mail enviado",
};

function LoginForm({
  onSuccess,
  onForgot,
}: {
  onSuccess: () => void;
  onForgot: () => void;
}) {
  const loginMutation = useLogin();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(data: LoginInput) {
    setError(null);
    try {
      await loginMutation.mutateAsync(data);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "E-mail ou senha inválidos");
    }
  }

  return (
    <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem>
            <FormLabel>E-mail</FormLabel>
            <FormControl>
              <Input type="email" autoComplete="email" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="password"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Senha</FormLabel>
            <FormControl>
              <Input type="password" autoComplete="current-password" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={loginMutation.isPending} className="w-full">
        {loginMutation.isPending ? "Entrando..." : "Entrar"}
      </Button>
      <button
        type="button"
        onClick={onForgot}
        className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Esqueci minha senha
      </button>
    </Form>
  );
}

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const registerMutation = useRegister();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(data: RegisterInput) {
    setError(null);
    try {
      await registerMutation.mutateAsync(data);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar conta");
    }
  }

  return (
    <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nome</FormLabel>
            <FormControl>
              <Input autoComplete="name" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem>
            <FormLabel>E-mail</FormLabel>
            <FormControl>
              <Input type="email" autoComplete="email" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="password"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Senha</FormLabel>
            <FormControl>
              <Input type="password" autoComplete="new-password" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={registerMutation.isPending} className="w-full">
        {registerMutation.isPending ? "Criando conta..." : "Criar conta"}
      </Button>
    </Form>
  );
}

function ForgotEmailForm({ dispatch }: { dispatch: React.Dispatch<Action> }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<RecoverPasswordInput>({
    resolver: zodResolver(recoverPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit({ email }: RecoverPasswordInput) {
    setError(null);
    startTransition(async () => {
      try {
        await recoverPassword({ email });
        dispatch({ type: "EMAIL_SENT" });
      } catch {
        setError("Erro ao enviar e-mail. Tente novamente.");
      }
    });
  }

  return (
    <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Digite seu e-mail e enviaremos um link para redefinir sua senha.
      </p>
      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem>
            <FormLabel>E-mail</FormLabel>
            <FormControl>
              <Input type="email" autoComplete="email" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Enviando..." : "Enviar link"}
      </Button>
      <button
        type="button"
        onClick={() => dispatch({ type: "BACK" })}
        className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Voltar para o login
      </button>
    </Form>
  );
}

function ForgotSuccess({ dispatch }: { dispatch: React.Dispatch<Action> }) {
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-muted-foreground">
        Verifique sua caixa de entrada e clique no link para redefinir sua senha.
      </p>
      <Button onClick={() => dispatch({ type: "TAB_LOGIN" })} className="w-full">
        Voltar para o login
      </Button>
    </div>
  );
}

type Props = { open: boolean; onClose: () => void };

export function AuthModal({ open, onClose }: Props) {
  const [state, dispatch] = useReducer(reducer, INITIAL);

  const isForgotFlow = state.step.startsWith("forgot");
  const showTabs = !isForgotFlow;

  function handleClose() {
    dispatch({ type: "CLOSE" });
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{TITLES[state.step]}</DialogTitle>
        </DialogHeader>

        {showTabs && (
          <div className="flex border-b text-sm">
            <button
              type="button"
              onClick={() => dispatch({ type: "TAB_LOGIN" })}
              className={`px-4 py-2 transition-colors ${
                state.step === "login"
                  ? "border-b-2 border-primary font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: "TAB_REGISTER" })}
              className={`px-4 py-2 transition-colors ${
                state.step === "register"
                  ? "border-b-2 border-primary font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Criar conta
            </button>
          </div>
        )}

        <div className="pt-2">
          {state.step === "login" && (
            <LoginForm
              onSuccess={handleClose}
              onForgot={() => dispatch({ type: "FORGOT_START" })}
            />
          )}
          {state.step === "register" && <RegisterForm onSuccess={handleClose} />}
          {state.step === "forgot-email" && <ForgotEmailForm dispatch={dispatch} />}
          {state.step === "forgot-success" && <ForgotSuccess dispatch={dispatch} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
