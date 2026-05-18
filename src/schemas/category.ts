import { z } from "zod";

export const categorySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  createdAt: z.string(),
});
export type Category = z.infer<typeof categorySchema>;

export const categoryCreateSchema = z.object({ name: z.string().min(1) });
export type CategoryCreate = z.infer<typeof categoryCreateSchema>;
