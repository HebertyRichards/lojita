import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import { services } from "@/services/main";

export const categoriesRouter = router({
  list: publicProcedure.query(() => services.getCategories()),

  create: protectedProcedure
    .input(z.object({ name: z.string().min(1) }))
    .mutation(({ input, ctx }) =>
      services.createCategory(input, ctx.accessToken)
    ),
});
