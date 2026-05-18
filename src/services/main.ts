import { router, publicProcedure, protectedProcedure } from "@/trpc/trpc";
import { z } from "zod";
import { productCreateSchema, productUpdateSchema, productQuerySchema } from "@/schemas/product";
import { categoryCreateSchema } from "@/schemas/category";
import { loginSchema, registerSchema } from "@/schemas/auth";
import {
  getProducts,
  getFeaturedProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from "./products";
import { getCategories, createCategory } from "./categories";
import { login, register, logout, getMe } from "./auth";

const productsRouter = router({
  list: publicProcedure
    .input(productQuerySchema)
    .query(({ input }) => getProducts(input)),

  featured: publicProcedure.query(() => getFeaturedProducts()),

  bySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(({ input }) => getProductBySlug(input.slug)),

  create: protectedProcedure
    .input(productCreateSchema)
    .mutation(({ input }) => createProduct(input)),

  update: protectedProcedure
    .input(z.object({ id: z.string().uuid(), data: productUpdateSchema }))
    .mutation(({ input }) => updateProduct(input.id, input.data)),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(({ input }) => deleteProduct(input.id)),
});

const categoriesRouter = router({
  list: publicProcedure.query(() => getCategories()),

  create: protectedProcedure
    .input(categoryCreateSchema)
    .mutation(({ input }) => createCategory(input)),
});

const authRouter = router({
  login: publicProcedure
    .input(loginSchema)
    .mutation(({ input }) => login(input)),

  register: publicProcedure
    .input(registerSchema)
    .mutation(({ input }) => register(input)),

  logout: protectedProcedure.mutation(() => logout()),

  me: protectedProcedure.query(({ ctx }) => getMe(ctx.accessToken)),
});

export const appRouter = router({
  products: productsRouter,
  categories: categoriesRouter,
  auth: authRouter,
});

export type AppRouter = typeof appRouter;

export const services = {
  getProducts,
  getFeaturedProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory,
  login,
  register,
  logout,
  getMe,
} as const;

export type Services = typeof services;
