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
  resetPasswordSchema,
} from "@/schemas/auth";
import { recoverPassword, resetPassword } from "@/services/auth";
import type { LoginInput, RegisterInput, RecoverPasswordInput, ResetPasswordInput } from "@/schemas/auth";

// ─── State machine ───────────────────────────────────────────────────────────

type Step = "login" | "register" | "forgot-email" | "forgot-token" | "forgot-new-password" | "forgot-success";

type State = { step: Step; email: string; token: string };

type Action =
  | { type: "TAB_LOGIN" }
  | { type: "TAB_REGISTER" }
  | { type: "FORGOT_START" }
  | { type: "EMAIL_SENT"; email: string }
  | { type: "TOKEN_CONFIRMED"; token: string }
  | { type: "RESET_DONE" }
  | { type: "BACK" }
  | { type: "CLOSE" };

const INITIAL: State = { step: "login", email: "", token: "" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "TAB_LOGIN": return { ...state, step: "login" };
    case "TAB_REGISTER": return { ...state, step: "register" };
    case "FORGOT_START": return { ...state, step: "forgot-email" };
    case "EMAIL_SENT": return { step: "forgot-token", email: action.email, token: "" };
    case "TOKEN_CONFIRMED": return { ...state, step: "forgot-new-password", token: action.token };
    case "RESET_DONE": return { ...state, step: "forgot-success" };
    case "BACK":
      if (state.step === "forgot-token") return { ...state, step: "forgot-email" };
      if (state.step === "forgot-new-password") return { ...state, step: "forgot-token" };
      return { ...state, step: "login" };
    case "CLOSE": return INITIAL;
  }
}

// ─── Step titles ─────────────────────────────────────────────────────────────

const TITLES: Record<Step, string> = {
  login: "Entrar",
  register: "Criar conta",
  "forgot-email": "Recuperar senha",
  "forgot-token": "Inserir código",
  "forgot-new-password": "Nova senha",
  "forgot-success": "Senha redefinida",
};

// ─── Login form ───────────────────────────────────────────────────────────────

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

// ─── Register form ────────────────────────────────────────────────────────────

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

// ─── Forgot — step 1: email ───────────────────────────────────────────────────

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
        dispatch({ type: "EMAIL_SENT", email });
      } catch {
        setError("Erro ao enviar e-mail. Tente novamente.");
      }
    });
  }

  return (
    <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Digite seu e-mail e enviaremos um código de recuperação.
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
        {isPending ? "Enviando..." : "Enviar código"}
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

// ─── Forgot — step 2: token ───────────────────────────────────────────────────

function ForgotTokenForm({
  email,
  dispatch,
}: {
  email: string;
  dispatch: React.Dispatch<Action>;
}) {
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (token.trim().length === 0) {
      setError("Insira o código recebido no e-mail");
      return;
    }
    dispatch({ type: "TOKEN_CONFIRMED", token: token.trim() });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Enviamos um código para <strong>{email}</strong>. Cole-o abaixo.
      </p>
      <div className="space-y-2">
        <label className="text-sm font-medium">Código</label>
        <Input
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Cole o código do e-mail"
          autoComplete="one-time-code"
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
      <Button type="submit" className="w-full">
        Confirmar código
      </Button>
      <button
        type="button"
        onClick={() => dispatch({ type: "BACK" })}
        className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Reenviar e-mail
      </button>
    </form>
  );
}

// ─── Forgot — step 3: new password ───────────────────────────────────────────

function ForgotNewPasswordForm({
  token,
  dispatch,
}: {
  token: string;
  dispatch: React.Dispatch<Action>;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, newPassword: "", confirmPassword: "" },
  });

  function onSubmit({ newPassword }: ResetPasswordInput) {
    setError(null);
    startTransition(async () => {
      try {
        await resetPassword(token, newPassword);
        dispatch({ type: "RESET_DONE" });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erro ao redefinir senha. Token inválido ou expirado."
        );
      }
    });
  }

  return (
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
  );
}

// ─── Forgot — step 4: success ─────────────────────────────────────────────────

function ForgotSuccess({ dispatch }: { dispatch: React.Dispatch<Action> }) {
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-muted-foreground">
        Senha redefinida com sucesso! Faça login com sua nova senha.
      </p>
      <Button
        onClick={() => dispatch({ type: "TAB_LOGIN" })}
        className="w-full"
      >
        Ir para o login
      </Button>
    </div>
  );
}

// ─── Main modal ───────────────────────────────────────────────────────────────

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
          {state.step === "forgot-token" && (
            <ForgotTokenForm email={state.email} dispatch={dispatch} />
          )}
          {state.step === "forgot-new-password" && (
            <ForgotNewPasswordForm token={state.token} dispatch={dispatch} />
          )}
          {state.step === "forgot-success" && <ForgotSuccess dispatch={dispatch} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
