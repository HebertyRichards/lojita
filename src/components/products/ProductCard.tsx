import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryBadge } from "@/components/categories/CategoryBadge";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/schemas/product";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full bg-muted rounded-t-lg overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="object-cover w-full h-full"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
              Sem imagem
            </div>
          )}
          {product.isFeatured && (
            <Badge className="absolute top-2 left-2">Destaque</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4 space-y-2">
        <h3 className="font-semibold line-clamp-2">{product.name}</h3>
        <CategoryBadge category={product.category} />
        <p className="text-muted-foreground text-sm line-clamp-2">
          {product.description}
        </p>
        <p className="font-bold text-lg">{formatCurrency(product.price)}</p>
        {product.stock === 0 && (
          <Badge variant="destructive">Sem estoque</Badge>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full" disabled={product.stock === 0}>
          Ver detalhes
        </Button>
      </CardFooter>
    </Card>
  );
}
