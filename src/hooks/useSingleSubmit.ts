"use client";

import { useRef, useState } from "react";

/** One click, one action (BR-116). A disabled button only refuses the second click after React
 * redraws it, so the ref refuses it at once. */
export function useSingleSubmit<Args extends unknown[]>(
  action: (...args: Args) => Promise<void>,
) {
  const running = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(...args: Args): Promise<void> {
    if (running.current) return;
    running.current = true;
    setIsSubmitting(true);
    try {
      await action(...args);
    } finally {
      running.current = false;
      setIsSubmitting(false);
    }
  }

  return { submit, isSubmitting };
}
