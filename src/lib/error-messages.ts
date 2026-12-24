import { ApiError } from "@/lib/api-error";
import type { ErrorCode, FieldCode } from "@/schemas/api-error";

const GENERAL = "Algo deu errado. Tente de novo em alguns minutos.";
const SIGNED_OUT = "Sua sessão terminou. Entre de novo para continuar.";
export const LOGIN_CHECK_FAILED = "Não conseguimos confirmar seu login.";
const CHANGED = "Os dados mudaram enquanto você estava aqui. Atualize a página e tente de novo.";

const MESSAGES: Record<ErrorCode, string> = {
  BAD_REQUEST: GENERAL,
  UNAUTHORIZED: SIGNED_OUT,
  FORBIDDEN: "Sua conta não tem permissão para fazer isso.",
  NOT_FOUND: "Não encontramos o que você procura.",
  METHOD_NOT_ALLOWED: GENERAL,
  CONFLICT: CHANGED,
  VALIDATION_ERROR: "Confira os campos e tente de novo.",
  TOO_MANY_REQUESTS: "Muitas tentativas. Espere um pouco e tente de novo.",
  INTERNAL_SERVER_ERROR: GENERAL,
  SERVICE_UNAVAILABLE: "A loja está fora do ar no momento. Tente de novo em alguns minutos.",
  INVALID_CREDENTIALS: "E-mail ou senha incorretos.",
  EMAIL_NOT_VERIFIED: "Confirme seu e-mail para entrar.",
  INVALID_VERIFICATION_CODE: "Código incorreto ou vencido. Confira ou peça outro.",
  ACCESS_EXPIRED: SIGNED_OUT,
  SESSION_ENDED: SIGNED_OUT,
  ALREADY_RENEWED: CHANGED,
  INVALID_CSRF: CHANGED,
  EMAIL_IN_USE: "Já existe uma conta com este e-mail. Entre ou recupere a senha.",
  INVALID_RECOVERY_LINK: "Este link já foi usado ou venceu. Peça outro em “Esqueci minha senha”.",
  LAST_FOUNDER: "A loja precisa de pelo menos um fundador ativo.",
  NO_ANSWER:
    "A loja não respondeu e não sabemos se deu certo. Confira sua conexão e tente de novo.",
  UNKNOWN: GENERAL,
};

const FIELD_MESSAGES: Record<FieldCode, string> = {
  REQUIRED: "Preencha este campo",
  TOO_SHORT: "Curto demais",
  TOO_LONG: "Longo demais",
  TOO_SMALL: "Valor abaixo do mínimo",
  TOO_LARGE: "Valor acima do máximo",
  NOT_ALLOWED: "Este campo não pode ser enviado",
  INVALID: "Valor inválido",
  WEAK_PASSWORD:
    "Use 8 ou mais caracteres, com letra maiúscula, letra minúscula, número e caractere especial",
  INCORRECT: "Senha incorreta",
};

export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return GENERAL;
  const { minutes } = error.body.params;
  if (error.code === "TOO_MANY_REQUESTS" && minutes) {
    return `Muitas tentativas. Tente de novo em ${minutes} ${minutes === 1 ? "minuto" : "minutos"}.`;
  }
  return MESSAGES[error.code];
}

export function fieldMessage(code: FieldCode): string {
  return FIELD_MESSAGES[code];
}
