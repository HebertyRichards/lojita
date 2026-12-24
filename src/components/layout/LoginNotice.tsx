"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { LOGIN_CHECK_FAILED } from "@/lib/error-messages";
import { SESSION_ENDED_NOTICE } from "@/lib/query-client";
import { useAuthContext } from "@/providers/auth";

const CHECK_NOTICE = "login-check";

/** Says that the login could not be confirmed, while that is true (BR-112). */
export function LoginNotice() {
  const { account, status, isChecking, checkAgain } = useAuthContext();
  // AdminGate says it in the page.
  const isAdmin = usePathname().startsWith("/admin");
  const isSignedIn = account !== null;

  useEffect(() => {
    if (status === "success" || isAdmin) {
      toast.dismiss(CHECK_NOTICE);
    } else if (status === "error" && !isChecking) {
      toast.error(LOGIN_CHECK_FAILED, {
        id: CHECK_NOTICE,
        duration: Infinity,
        closeButton: true,
        // 48 pixels to touch (BR-111). The close button only looks smaller.
        classNames: {
          actionButton: "h-12! px-4!",
          closeButton: "after:absolute after:-inset-3.75",
        },
        action: {
          label: "Tentar de novo",
          onClick: (event) => {
            // The notice stays, so the person sees that the site is trying.
            event.preventDefault();
            toast.loading("Confirmando seu login...", { id: CHECK_NOTICE, action: undefined });
            checkAgain();
          },
        },
      });
    }
  }, [status, isChecking, isAdmin, checkAgain]);

  useEffect(() => {
    if (isSignedIn) toast.dismiss(SESSION_ENDED_NOTICE);
  }, [isSignedIn]);

  return null;
}
