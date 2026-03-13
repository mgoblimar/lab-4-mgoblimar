"use client";

import { Button } from "@/components/ui/button";
import CategoryCard from "./CategoryCard";
import CategoryRowView from "./CategoryRowView";
import { Category, Product } from "@/app/dashboard/page";

interface InventoryListProps {
  categories: Category[];
  view: "grid" | "rows";
  isDynamic: boolean;
  searchQuery: string;
  onClearSearch: () => void;
  onCategoryDeleted: (id: string) => void;
  onProductAdded: (categoryId: string, product: any) => void;
  onProductDeleted: (categoryId: string, productId: string) => void;
  onProductUpdated: (categoryId: string, updatedProduct: Product) => void;
}

export default function InventoryList({
  categories,
  view,
  isDynamic,
  searchQuery,
  onClearSearch,
  onCategoryDeleted,
  onProductAdded,
  onProductDeleted,
  onProductUpdated,
}: InventoryListProps) {
  if (categories.length === 0) {
    return (
      <div className="py-32 text-center bg-white border-2 border-dashed border-[#e5dbdb] rounded-3xl">
        <p className="text-[#7a6f70] font-bold uppercase tracking-widest text-sm">
          {searchQuery ? "No records match your search." : "No categories found. Click 'New Category' to begin."}
        </p>
        {searchQuery && (
          <Button 
            variant="outline" 
            onClick={onClearSearch} 
            className="mt-4 rounded-lg font-bold text-xs uppercase tracking-wider border-[#e5dbdb]"
          >
            Clear Search
          </Button>
        )}
      </div>
    );
  }

  if (view === "grid") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            isDynamic={isDynamic}
            onCategoryDeleted={onCategoryDeleted}
            onProductAdded={onProductAdded}
            onProductDeleted={onProductDeleted}
            onProductUpdated={onProductUpdated}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {categories.map((category) => (
        <CategoryRowView
          key={category.id}
          category={category}
          isDynamic={isDynamic}
          onCategoryDeleted={onCategoryDeleted}
          onProductAdded={onProductAdded}
          onProductDeleted={onProductDeleted}
          onProductUpdated={onProductUpdated}
        />
      ))}
    </div>
  );
}
