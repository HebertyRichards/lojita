import { router } from "../trpc";
import { productsRouter } from "./products";
import { categoriesRouter } from "./categories";
import { authRouter } from "./auth";

export const appRouter = router({
  products: productsRouter,
  categories: categoriesRouter,
  auth: authRouter,
});

export type AppRouter = typeof appRouter;
