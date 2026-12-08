import { CATEGORY_STYLES } from "@/lib/constants";
import type { Category } from "@/types";

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${CATEGORY_STYLES[category].badge}`}>
      {category}
    </span>
  );
}
