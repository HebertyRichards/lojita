import { describe, expect, it } from "vitest";
import {
  changePasswordSchema,
  loginSchema,
  newPasswordSchema,
  recoverPasswordSchema,
  registerSchema,
  resetPasswordSchema,
  verificationCodeSchema,
} from "@/schemas/auth";

const GOOD = "Senha-boa1";
const TOO_LONG = "Senha longa demais. Use até 72 letras sem acento";
const DIFFERENT = "As senhas não coincidem";

// The same cases as tests/test_passwords.py in the API.
describe("BR-003: a new password", () => {
  it.each(["Senha-1a", "ÁçÃO-123", "Aa1!" + "x".repeat(68)])("accepts %s", (password) => {
    expect(newPasswordSchema.parse(password)).toBe(password);
  });

  it.each([
    ["Senh-1a", "Falta: 8 caracteres"],
    ["senha-boa1", "Falta: uma letra maiúscula"],
    ["SENHA-BOA1", "Falta: uma letra minúscula"],
    ["Senha-boa", "Falta: um número"],
    ["SenhaBoa1", "Falta: um caractere especial"],
    ["Senha boa1", "Falta: um caractere especial"],
    ["Aa1!" + "x".repeat(69), TOO_LONG],
    ["Aa1!" + "é".repeat(35), TOO_LONG], // 39 characters, 74 bytes
  ])("refuses %s", (password, message) => {
    const { error } = newPasswordSchema.safeParse(password);
    expect(error?.issues.map((issue) => issue.message)).toEqual([message]);
  });

  it("is asked for at sign-up, in the recovery and in the change", () => {
    const weak = "abc";
    const register = { name: "Ana", email: "ana@example.com" };
    const change = { currentPassword: GOOD };

    expect(registerSchema.safeParse({ ...register, password: GOOD }).success).toBe(true);
    expect(registerSchema.safeParse({ ...register, password: weak }).success).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ password: weak, confirmPassword: weak }).success,
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({ ...change, newPassword: weak, confirmPassword: weak })
        .success,
    ).toBe(false);
  });
});

it("an old weak password still signs in and can be changed", () => {
  expect(loginSchema.parse({ email: "ana@example.com", password: "abc" }).password).toBe("abc");
  expect(
    changePasswordSchema.safeParse({
      currentPassword: "abc",
      newPassword: GOOD,
      confirmPassword: GOOD,
    }).success,
  ).toBe(true);
});

it("a different confirmation is refused next to its field", () => {
  const reset = resetPasswordSchema.safeParse({ password: GOOD, confirmPassword: "other" });
  const change = changePasswordSchema.safeParse({
    currentPassword: "abc",
    newPassword: GOOD,
    confirmPassword: "other",
  });

  for (const { error } of [reset, change]) {
    expect(error?.issues).toMatchObject([{ path: ["confirmPassword"], message: DIFFERENT }]);
  }
});

describe("BR-121: the confirmation code", () => {
  it("keeps the zero at the start", () => {
    expect(verificationCodeSchema.parse({ code: " 012345 " })).toEqual({ code: "012345" });
  });

  it.each(["12345", "1234567", "12345a", "12 456", ""])("refuses '%s'", (code) => {
    expect(verificationCodeSchema.safeParse({ code }).success).toBe(false);
  });
});

it("the email goes without spaces around and in lowercase", () => {
  const email = "  Ana@Example.COM ";

  expect(loginSchema.parse({ email, password: "abc" }).email).toBe("ana@example.com");
  expect(registerSchema.parse({ name: "Ana", email, password: GOOD }).email).toBe(
    "ana@example.com",
  );
  expect(recoverPasswordSchema.parse({ email }).email).toBe("ana@example.com");
});
