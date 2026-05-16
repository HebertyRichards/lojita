import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import { services } from "@/services/main";

export const authRouter = router({
  login: publicProcedure
    .input(
      z.object({ email: z.string().email(), password: z.string().min(6) })
    )
    .mutation(({ input }) => services.login(input)),

  register: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        name: z.string().min(1),
        password: z.string().min(6),
      })
    )
    .mutation(({ input }) => services.register(input)),

  logout: protectedProcedure.mutation(({ ctx }) =>
    services.logout(ctx.accessToken)
  ),
});
