import "@tanstack/react-query";
import "react";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      showsOwnError?: boolean;
    };
  }
}

declare module "react" {
  interface CSSProperties {
    [variable: `--${string}`]: string | undefined;
  }
}
