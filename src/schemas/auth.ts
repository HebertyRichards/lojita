import { z } from "zod";

const MAX_PASSWORD_BYTES = 72;

const PASSWORD_ITEMS = [
  { label: "8 caracteres", has: (password: string) => [...password].length >= 8 },
  { label: "uma letra maiúscula", has: (password: string) => /\p{Uppercase}/u.test(password) },
  { label: "uma letra minúscula", has: (password: string) => /\p{Lowercase}/u.test(password) },
  { label: "um número", has: (password: string) => /[0-9]/.test(password) },
  {
    label: "um caractere especial",
    has: (password: string) => /[^\p{L}\p{N}\s]/u.test(password),
  },
];

/** BR-003, the same rule as helpers/passwords.py in the API, plus the list of what is missing. */
export const newPasswordSchema = z.string().superRefine((password, context) => {
  const missing = PASSWORD_ITEMS.filter((item) => !item.has(password)).map((item) => item.label);
  if (missing.length > 0) {
    context.addIssue({ code: "custom", message: `Falta: ${missing.join(", ")}` });
  } else if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    context.addIssue({ code: "custom", message: "Senha longa demais. Use até 72 letras sem acento" });
  }
});

const emailSchema = z.string().trim().toLowerCase().pipe(z.email("E-mail inválido"));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Digite sua senha"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Digite seu nome").max(120, "Use até 120 caracteres"),
  email: emailSchema,
  password: newPasswordSchema,
});
export type RegisterInput = z.infer<typeof registerSchema>;

/** BR-121. Text, not a number: the code may start with 0. */
export const verificationCodeSchema = z.object({
  code: z.string().trim().regex(/^[0-9]{6}$/, "Digite os 6 números do código"),
});
export type VerificationCodeInput = z.infer<typeof verificationCodeSchema>;

export const recoverPasswordSchema = z.object({ email: emailSchema });
export type RecoverPasswordInput = z.infer<typeof recoverPasswordSchema>;

const DIFFERENT_PASSWORDS = { message: "As senhas não coincidem", path: ["confirmPassword"] };

export const resetPasswordSchema = z
  .object({ password: newPasswordSchema, confirmPassword: z.string() })
  .refine((data) => data.password === data.confirmPassword, DIFFERENT_PASSWORDS);
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Digite a senha atual"),
    newPassword: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, DIFFERENT_PASSWORDS);
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const roleSchema = z.enum(["CUSTOMER", "ADMIN", "FOUNDER"]);
export type Role = z.infer<typeof roleSchema>;

export const accountSchema = z.object({
  name: z.string(),
  email: z.string(),
  role: roleSchema,
});
export type Account = z.infer<typeof accountSchema>;

export const sessionSchema = z.object({
  account: accountSchema,
  csrfToken: z.string(),
});
export type Session = z.infer<typeof sessionSchema>;
