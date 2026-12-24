"use client";

import { useReducer } from "react";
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
import {
  useLogin,
  useRecoverPassword,
  useRegister,
  useResendVerification,
  useVerifyEmail,
} from "@/hooks/useAuth";
import { useSingleSubmit } from "@/hooks/useSingleSubmit";
import { ApiError } from "@/lib/api-error";
import { errorMessage } from "@/lib/error-messages";
import { showFormError } from "@/lib/form-errors";
import {
  loginSchema,
  registerSchema,
  recoverPasswordSchema,
  verificationCodeSchema,
} from "@/schemas/auth";
import type {
  LoginInput,
  RegisterInput,
  RecoverPasswordInput,
  VerificationCodeInput,
} from "@/schemas/auth";

/** The password stays only here, until the code is typed or the window closes. */
type Unconfirmed = { credentials: LoginInput; codeWasSent: boolean };

type State =
  | { step: "login" | "register" | "forgot-email" | "forgot-success" }
  | ({ step: "confirm" } & Unconfirmed);

type Step = State["step"];

type Action =
  | { type: "TAB_LOGIN" }
  | { type: "TAB_REGISTER" }
  | ({ type: "CONFIRM" } & Unconfirmed)
  | { type: "FORGOT_START" }
  | { type: "EMAIL_SENT" }
  | { type: "BACK" }
  | { type: "CLOSE" };

const INITIAL: State = { step: "login" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "TAB_LOGIN":    return { step: "login" };
    case "TAB_REGISTER": return { step: "register" };
    case "CONFIRM":
      return {
        step: "confirm",
        credentials: action.credentials,
        codeWasSent: action.codeWasSent,
      };
    case "FORGOT_START": return { step: "forgot-email" };
    case "EMAIL_SENT":   return { step: "forgot-success" };
    case "BACK":         return { step: "login" };
    case "CLOSE":        return INITIAL;
  }
}

const TITLES: Record<Step, string> = {
  login:           "Entrar",
  register:        "Criar conta",
  confirm:         "Confirme seu e-mail",
  "forgot-email":  "Recuperar senha",
  "forgot-success": "Confira seu e-mail",
};

function LoginForm({
  onSuccess,
  onUnconfirmed,
  onForgot,
}: {
  onSuccess: () => void;
  onUnconfirmed: (credentials: LoginInput) => void;
  onForgot: () => void;
}) {
  const login = useLogin();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const { submit, isSubmitting } = useSingleSubmit(async (data: LoginInput) => {
    try {
      await login.mutateAsync(data);
      onSuccess();
    } catch (error) {
      if (error instanceof ApiError && error.code === "EMAIL_NOT_VERIFIED") onUnconfirmed(data);
      else showFormError(form, error, ["email", "password"]);
    }
  });

  return (
    <Form form={form} onSubmit={submit} className="space-y-4">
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
      <FormError />
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Entrando..." : "Entrar"}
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

function RegisterForm({ onCreated }: { onCreated: (credentials: LoginInput) => void }) {
  const register = useRegister();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const { submit, isSubmitting } = useSingleSubmit(async (data: RegisterInput) => {
    try {
      await register.mutateAsync(data);
      onCreated({ email: data.email, password: data.password });
    } catch (error) {
      showFormError(form, error, ["name", "email", "password"]);
    }
  });

  return (
    <Form form={form} onSubmit={submit} className="space-y-4">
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
            <FormDescription>
              8 ou mais caracteres, com letra maiúscula, letra minúscula, número e caractere especial.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormError />
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Criando conta..." : "Criar conta"}
      </Button>
    </Form>
  );
}

function ConfirmForm({
  credentials,
  codeWasSent,
  onSuccess,
  onBack,
}: Unconfirmed & { onSuccess: () => void; onBack: () => void }) {
  const verifyEmail = useVerifyEmail();
  const resend = useResendVerification();

  const form = useForm<VerificationCodeInput>({
    resolver: zodResolver(verificationCodeSchema),
    defaultValues: { code: "" },
  });

  const { submit, isSubmitting } = useSingleSubmit(async ({ code }: VerificationCodeInput) => {
    try {
      await verifyEmail.mutateAsync({ ...credentials, code });
      onSuccess();
    } catch (error) {
      if (error instanceof ApiError && error.code === "INVALID_VERIFICATION_CODE") {
        form.setError("code", { message: errorMessage(error) }, { shouldFocus: true });
      } else {
        showFormError(form, error, ["code"]);
      }
    }
  });

  const { submit: sendAgain, isSubmitting: isSending } = useSingleSubmit(async () => {
    form.clearErrors();
    try {
      await resend.mutateAsync(credentials.email);
    } catch (error) {
      showFormError(form, error, []);
    }
  });

  return (
    <Form form={form} onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {codeWasSent
          ? "Sua conta foi criada. Para começar a usar, digite"
          : "Esta conta ainda não foi confirmada. Peça outro código ou digite"}{" "}
        os 6 números que enviamos para{" "}
        <strong className="break-words text-foreground">{credentials.email}</strong>.
      </p>
      <FormField
        control={form.control}
        name="code"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Código</FormLabel>
            <FormControl>
              <Input inputMode="numeric" autoComplete="one-time-code" autoFocus {...field} />
            </FormControl>
            <FormDescription>Ele vale por 15 minutos. Confira também o spam.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormError />
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Confirmando..." : "Confirmar e entrar"}
      </Button>
      <Button
        type="button"
        variant="outline"
        disabled={isSending}
        onClick={() => void sendAgain()}
        className="w-full"
      >
        {isSending ? "Pedindo..." : "Pedir outro código"}
      </Button>
      <p role="status" className="text-center text-sm text-muted-foreground">
        {resend.isSuccess &&
          "Pedido feito. O código chega em alguns minutos e só o mais novo funciona. Enviamos no máximo 1 por minuto e 5 por hora."}
      </p>
      <button
        type="button"
        onClick={onBack}
        className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Voltar para o login
      </button>
    </Form>
  );
}

function ForgotEmailForm({ dispatch }: { dispatch: React.Dispatch<Action> }) {
  const recoverPassword = useRecoverPassword();

  const form = useForm<RecoverPasswordInput>({
    resolver: zodResolver(recoverPasswordSchema),
    defaultValues: { email: "" },
  });

  const { submit, isSubmitting } = useSingleSubmit(async (data: RecoverPasswordInput) => {
    try {
      await recoverPassword.mutateAsync(data);
      dispatch({ type: "EMAIL_SENT" });
    } catch (error) {
      showFormError(form, error, ["email"]);
    }
  });

  return (
    <Form form={form} onSubmit={submit} className="space-y-4">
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
      <FormError />
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Enviando..." : "Enviar link"}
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
        Se houver uma conta com este e-mail, o link para criar uma nova senha chega em alguns
        minutos. Ele vale por 30 minutos. Confira também o spam.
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

  const showTabs = state.step === "login" || state.step === "register";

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
              onUnconfirmed={(credentials) =>
                dispatch({ type: "CONFIRM", credentials, codeWasSent: false })
              }
              onForgot={() => dispatch({ type: "FORGOT_START" })}
            />
          )}
          {state.step === "register" && (
            <RegisterForm
              onCreated={(credentials) =>
                dispatch({ type: "CONFIRM", credentials, codeWasSent: true })
              }
            />
          )}
          {state.step === "confirm" && (
            <ConfirmForm
              credentials={state.credentials}
              codeWasSent={state.codeWasSent}
              onSuccess={handleClose}
              onBack={() => dispatch({ type: "BACK" })}
            />
          )}
          {state.step === "forgot-email" && <ForgotEmailForm dispatch={dispatch} />}
          {state.step === "forgot-success" && <ForgotSuccess dispatch={dispatch} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
