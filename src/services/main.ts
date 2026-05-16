import { getProducts } from "./product/getProducts";
import { getFeaturedProducts } from "./product/getFeaturedProducts";
import { getProductBySlug } from "./product/getProductBySlug";
import { createProduct } from "./product/createProduct";
import { updateProduct } from "./product/updateProduct";
import { deleteProduct } from "./product/deleteProduct";
import { getCategories } from "./category/getCategories";
import { createCategory } from "./category/createCategory";
import { login } from "./auth/login";
import { register } from "./auth/register";
import { logout } from "./auth/logout";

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
} as const;

export type Services = typeof services;
