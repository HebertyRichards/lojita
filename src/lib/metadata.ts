import type { Metadata } from "next";
import { getPublicEnv } from "@/lib/env";

export const siteMetadata = {
  name: "Loja",
  url: getPublicEnv().NEXT_PUBLIC_APP_URL,
  description: "E-commerce com os melhores produtos",
} as const;

/** The root layout adds the store name to every title, so none repeats it (BR-118). */
const pages = {
  "/": {
    // The home page shares its folder with that layout, and Next.js does not add the name there.
    title: { absolute: `Início | ${siteMetadata.name}` },
    description: "Os melhores produtos com os melhores preços",
    keywords: ["loja", "ecommerce", "compras"],
  },
  "/products": {
    title: "Produtos",
    description: "Explore nossa seleção completa de produtos",
  },
  "/reset-password": {
    title: "Redefinir senha",
    robots: { index: false },
  },
  "/admin": {
    title: "Admin",
  },
  "/admin/products": {
    title: "Admin: Produtos",
  },
  "/admin/categories": {
    title: "Admin: Categorias",
  },
} satisfies Record<string, Metadata>;

export function getPageMetadata(path: keyof typeof pages): Metadata {
  return pages[path];
}
