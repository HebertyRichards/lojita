import type { Metadata } from "next";
import { getPublicEnv } from "@/lib/env";

type PageMetadata = {
  title: string;
  description?: string;
  keywords?: string[];
};

const metadataMap: Record<string, PageMetadata> = {
  "/": {
    title: "Loja — Início",
    description: "Os melhores produtos com os melhores preços",
    keywords: ["loja", "ecommerce", "compras"],
  },
  "/products": {
    title: "Produtos — Loja",
    description: "Explore nossa seleção completa de produtos",
  },
  "/admin": {
    title: "Admin — Dashboard",
  },
  "/admin/products": {
    title: "Admin — Produtos",
  },
  "/admin/categories": {
    title: "Admin — Categorias",
  },
  "/login": {
    title: "Entrar — Loja",
  },
  "/register": {
    title: "Criar conta — Loja",
  },
};

const defaultMetadata: PageMetadata = {
  title: "Loja",
  description: "E-commerce com os melhores produtos",
};

export function getPageMetadata(pathname: string): Metadata {
  const page = metadataMap[pathname] ?? defaultMetadata;
  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
  };
}

export const siteMetadata = {
  name: "Loja",
  url: getPublicEnv().NEXT_PUBLIC_APP_URL,
  description: "E-commerce com os melhores produtos",
} as const;
