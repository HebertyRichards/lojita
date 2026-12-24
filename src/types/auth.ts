import type { QueryStatus } from "@tanstack/react-query";
import type { Session } from "@/schemas/auth";

export interface AuthContextValue {
  account: Session["account"] | null;
  csrfToken: Session["csrfToken"];
  status: QueryStatus;
  isChecking: boolean;
  checkAgain: () => void;
}
