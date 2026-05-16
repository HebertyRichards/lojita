import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import { services } from "@/services/main";

const productCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  imageUrl: z.string().url().optional(),
  isFeatured: z.boolean().optional(),
  categoryId: z.string().uuid(),
});

const productUpdateSchema = productCreateSchema.partial();

export const productsRouter = router({
  list: publicProcedure
    .input(
      z.object({
        page: z.number().int().min(1).default(1),
        limit: z.number().int().min(1).max(100).default(20),
        search: z.string().optional(),
        categoryId: z.string().uuid().optional(),
      })
    )
    .query(({ input }) => services.getProducts(input)),

  featured: publicProcedure.query(() => services.getFeaturedProducts()),

  bySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(({ input }) => services.getProductBySlug(input.slug)),

  create: protectedProcedure
    .input(productCreateSchema)
    .mutation(({ input, ctx }) =>
      services.createProduct(input, ctx.accessToken)
    ),

  update: protectedProcedure
    .input(z.object({ id: z.string().uuid(), data: productUpdateSchema }))
    .mutation(({ input, ctx }) =>
      services.updateProduct(input.id, input.data, ctx.accessToken)
    ),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(({ input, ctx }) =>
      services.deleteProduct(input.id, ctx.accessToken)
    ),
});
