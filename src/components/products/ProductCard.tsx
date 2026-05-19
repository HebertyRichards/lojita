import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { CategoryBadge } from "@/components/categories/CategoryBadge";
import { formatCurrency, cn } from "@/lib/utils";
import type { Product } from "@/schemas/product";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const outOfStock = product.stock === 0;

  return (
    <article className="group flex flex-col bg-surface-raised border border-border rounded-xl overflow-hidden hover:border-primary/40 transition-colors duration-200">
      <div className="relative aspect-[4/3] bg-surface overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-foreground-subtle text-sm">
            Sem imagem
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isFeatured && (
            <span className="bg-primary text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-md">
              Destaque
            </span>
          )}
          {outOfStock && (
            <span className="bg-destructive text-destructive-foreground text-xs font-medium px-2 py-0.5 rounded-md">
              Sem estoque
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="space-y-1.5 flex-1">
          <CategoryBadge category={product.category} />
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 text-foreground">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-xs text-foreground-muted line-clamp-2">
              {product.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-1">
          <p className="font-bold text-lg text-foreground">
            {formatCurrency(product.price)}
          </p>
        </div>

        {outOfStock ? (
          <Button disabled className="w-full opacity-50">
            Indisponível
          </Button>
        ) : (
          <Link
            href={`/products/${product.slug}`}
            className={cn(
              buttonVariants(),
              "w-full gradient-primary border-0 hover:opacity-90 transition-opacity"
            )}
          >
            Ver detalhes
          </Link>
        )}
      </div>
    </article>
  );
}
