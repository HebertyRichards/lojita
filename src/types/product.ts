import type { Category } from "./category";

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  category: Category;
  createdAt: string;
};

export type ProductCreate = {
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
  isFeatured?: boolean;
  categoryId: string;
};

export type ProductUpdate = Partial<ProductCreate>;

export type ProductListResponse = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
};

export type ProductQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
};
