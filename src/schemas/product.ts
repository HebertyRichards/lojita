import { z } from "zod";
import { categorySchema } from "./category";

export const productSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  price: z.number(),
  stock: z.number().int(),
  imageUrl: z.string().url().nullable(),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  category: categorySchema,
  createdAt: z.string(),
});
export type Product = z.infer<typeof productSchema>;

export const productCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  imageUrl: z.string().url().optional(),
  isFeatured: z.boolean().optional(),
  categoryId: z.string().uuid(),
});
export type ProductCreate = z.infer<typeof productCreateSchema>;

export const productUpdateSchema = productCreateSchema.partial();
export type ProductUpdate = z.infer<typeof productUpdateSchema>;

export const productQuerySchema = z.object({
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
  search: z.string().optional(),
  categoryId: z.string().uuid().optional(),
});
// z.input gives the "before-parse" type where optional+default fields are optional
export type ProductQueryParams = z.input<typeof productQuerySchema>;

export const productListSchema = z.object({
  items: z.array(productSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  hasNext: z.boolean(),
});
export type ProductListResponse = z.infer<typeof productListSchema>;
