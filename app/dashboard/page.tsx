"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import AddCategoryForm from "@/components/dashboard/AddCategoryForm";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import InventoryList from "@/components/dashboard/InventoryList";
import { toast } from "sonner";

export interface Product {  
  id: string; 
  name: string;
  categoryId: string;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
  image?: string | null;
  images: string[];
}

export interface Category {
  id: string;
  name: string;
  image?: string | null;
  products: Product[];
}

export default function Dashboard() {
  const { status } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [view, setView] = useState<"grid" | "rows">("rows");
  const [isDynamic, setIsDynamic] = useState(true);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFilter, setSearchFilter] = useState<"all" | "category" | "product">("all");

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/category");
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchCategories();
    }
  }, [status]);

  const handleCategoryAdded = (newCategory: Category) => {
    setCategories((prev) => [{ ...newCategory, products: [] }, ...prev]);
    setIsAddingCategory(false);
  };

  const handleCategoryDeleted = (categoryId: string) => {
    const categoryToRestore = categories.find(c => c.id === categoryId);
    if (!categoryToRestore) return;

    setCategories((prev) => prev.filter((c) => c.id !== categoryId));

    let isCancelled = false;
    const timeoutId = setTimeout(async () => {
      if (isCancelled) return;
      try {
        await fetch(`/api/category/${categoryId}`, { method: "DELETE" });
      } catch (error) {
        console.error("Failed to delete category:", error);
      }
    }, 5000);

    toast.error("Category Removed", {
      description: `"${categoryToRestore.name}" has been hidden.`,
      duration: 5000,
      action: {
        label: "Undo",
        onClick: () => {
          isCancelled = true;
          clearTimeout(timeoutId);
          setCategories((prev) => [categoryToRestore, ...prev]);
          toast.success("Category Restored");
        },
      },
    });
  };

  const handleProductAdded = (categoryId: string, newProduct: Product) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, products: [...cat.products, newProduct] }
          : cat,
      ),
    );
  };

  const handleProductDeleted = (categoryId: string, productId: string) => {
    const category = categories.find(c => c.id === categoryId);
    if (!category) return;
    const productToRestore = category.products.find(p => p.id === productId);
    if (!productToRestore) return;

    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, products: cat.products.filter((p) => p.id !== productId) }
          : cat
      )
    );

    let isCancelled = false;
    const timeoutId = setTimeout(async () => {
      if (isCancelled) return;
      try {
        await fetch(`/api/product/${productId}`, { method: "DELETE" });
      } catch (error) {
        console.error("Failed to delete product:", error);
      }
    }, 5000);

    toast.error("Product Removed", {
      description: `"${productToRestore.name}" has been hidden.`,
      duration: 5000,
      action: {
        label: "Undo",
        onClick: () => {
          isCancelled = true;
          clearTimeout(timeoutId);
          setCategories((prev) =>
            prev.map((cat) =>
              cat.id === categoryId
                ? { ...cat, products: [...cat.products, productToRestore] }
                : cat
            )
          );
          toast.success("Product Restored");
        },
      },
    });
  };

  const handleProductUpdated = (categoryId: string, updatedProduct: Product) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              products: cat.products.map((p) => 
                p.id === updatedProduct.id ? updatedProduct : p
              ),
            }
          : cat
      )
    );
  };

  // Derived state for filtered categories
  const filteredCategories = categories.map(category => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return category;

    const matchesCategory = category.name.toLowerCase().includes(query);
    const matchedProducts = category.products.filter(p => p.name.toLowerCase().includes(query));

    if (searchFilter === "category") {
      return matchesCategory ? category : null;
    }

    if (searchFilter === "product") {
      return matchedProducts.length > 0 ? { ...category, products: matchedProducts } : null;
    }

    if (matchesCategory) return category; 
    if (matchedProducts.length > 0) return { ...category, products: matchedProducts }; 

    return null;
  }).filter(Boolean) as Category[];

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-[#fbf8f8] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ae5d67]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf8f8] p-4 md:p-8 font-sans text-[#0c0607]">
      <div className="max-w-[1800px] mx-auto">
        <DashboardHeader 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchFilter={searchFilter}
          setSearchFilter={setSearchFilter}
          view={view}
          setView={setView}
          isDynamic={isDynamic}
          setIsDynamic={setIsDynamic}
          onAddCategory={() => setIsAddingCategory(true)}
          activeCount={filteredCategories.length}
        />

        <main>
          <InventoryList 
            categories={filteredCategories}
            view={view}
            isDynamic={isDynamic}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery("")}
            onCategoryDeleted={handleCategoryDeleted}
            onProductAdded={handleProductAdded}
            onProductDeleted={handleProductDeleted}
            onProductUpdated={handleProductUpdated}
          />
        </main>
      </div>

      {/* Add Category Modal */}
      {isAddingCategory && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0c0607]/60 backdrop-blur-md" onClick={() => setIsAddingCategory(false)}></div>
          <div className="relative w-full max-w-md">
            <AddCategoryForm 
              onCategoryAdded={handleCategoryAdded} 
              onClose={() => setIsAddingCategory(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
