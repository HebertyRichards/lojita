import type { Category } from "@/schemas/category";

type CategoryBadgeProps = {
  category: Category;
};

export function CategoryBadge({ category }: CategoryBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-md bg-info/10 border border-info/20 px-2 py-0.5 text-xs font-medium text-info">
      {category.name}
    </span>
  );
}
