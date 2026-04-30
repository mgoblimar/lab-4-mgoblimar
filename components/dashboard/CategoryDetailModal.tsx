"use client";

import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ProductItem from "./ProductItem";
import ConfirmationModal from "./ConfirmationModal";

interface Product {
  id: number;
  name: string;
  categoryId: number;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
  image?: string | null;
  images: string[];
}

interface Category {
  id: number;
  name: string;
  products: Product[];
}

interface CategoryDetailModalProps {
  category: Category;
  isOpen: boolean;
  onClose: () => void;
  isDynamic: boolean;
  onCategoryDeleted: (id: number) => void;
  onProductDeleted: (categoryId: number, productId: number) => void;
  onProductUpdated: (categoryId: number, updatedProduct: Product) => void;
}

function ExecutiveProductCard({ product, isDynamic }: { product: Product; isDynamic: boolean }) {
  const [imageIdx, setImageIdx] = useState(0);
  const allImages = product.images?.length > 0 ? product.images : product.image ? [product.image] : [];

  useEffect(() => {
    setImageIdx(0);
    if (!isDynamic || allImages.length <= 1) return;
    const interval = setInterval(() => {
      setImageIdx((prev) => (prev + 1) % allImages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [allImages.length, isDynamic]);

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImageIdx((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImageIdx((prev) => (prev + 1) % allImages.length);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center w-full">

      {/* ── Image panel ── */}
      <div className="relative aspect-square w-full max-w-[520px] mx-auto rounded-3xl overflow-hidden bg-slate-100 shadow-2xl group/img flex items-center justify-center">
        {allImages.length > 0 ? (
          <img
            src={allImages[imageIdx]}
            alt={product.name}
            className="w-full h-full object-cover transition-opacity duration-500"
          />
        ) : (
          <div className="flex flex-col items-center gap-4 text-slate-300">
            <svg className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs font-black uppercase tracking-[0.25em]">No Image</span>
          </div>
        )}

        {/* Price badge */}
        <div className="absolute top-5 right-5">
          <span className="bg-slate-900 text-white font-black px-5 py-2.5 text-lg rounded-2xl shadow-xl">
            ${product.price?.toLocaleString(undefined, { minimumFractionDigits: 2 }) ?? "0.00"}
          </span>
        </div>

        {/* Image nav buttons — only when multiple images */}
        {allImages.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextImage}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {allImages.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setImageIdx(i); }}
                  className={`h-1.5 rounded-full transition-all ${i === imageIdx ? "w-5 bg-white" : "w-1.5 bg-white/40"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── Info panel ── */}
      <div className="flex flex-col justify-center gap-8">

        {/* Product name */}
        <h4 className="text-5xl lg:text-7xl font-black text-slate-900 leading-[0.95] tracking-tight">
          {product.name}
        </h4>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-8 border-y border-slate-100 py-8">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Current Inventory</p>
            <p className={`text-5xl font-black leading-none ${(product.stock ?? 0) > 0 ? "text-slate-800" : "text-rose-500"}`}>
              {product.stock ?? 0}
              <span className="text-xl font-bold text-slate-400 ml-2">Units</span>
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Unit Valuation</p>
            <p className="text-5xl font-black text-slate-800 leading-none">
              ${product.price?.toLocaleString() ?? "0"}
            </p>
          </div>
        </div>

        {/* Description */}
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">
            Internal Memo / Description
          </p>
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
            <p className="text-slate-500 font-medium leading-relaxed text-base">
              {product.description || "No description has been added for this product."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CategoryDetailModal({
  category,
  isOpen,
  onClose,
  isDynamic,
  onCategoryDeleted,
  onProductDeleted,
  onProductUpdated,
}: CategoryDetailModalProps) {
  const allProducts = category.products;
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [api, setApi] = useState<CarouselApi>();

  const handleDeleteCategory = async () => {
    try {
      const response = await fetch(`/api/category/${category.id}`, { method: "DELETE" });
      if (response.ok) {
        onCategoryDeleted(category.id);
        onClose();
      }
    } catch (error) {
      console.error("Failed to delete category:", error);
    }
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
        {/* 
          Using SheetContent instead of DialogContent. 
          side="right" makes it slide from the right.
          w-[95vw] and sm:max-w-[95vw] forces it to be massive.
        */}
        <SheetContent side="right" className="w-full sm:w-[95vw] sm:max-w-[95vw] p-0 flex flex-col bg-white border-l border-slate-200 shadow-2xl transition-all duration-300">
          
          {/* Header */}
          <SheetHeader className="px-10 py-8 border-b border-slate-100 shrink-0 bg-slate-50/80 text-left">
            <div className="flex justify-between items-start">
              <div>
                <SheetTitle className="text-4xl font-black text-slate-900 tracking-tight">
                  {category.name}
                </SheetTitle>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    {category.products.length} Registered SKUs
                  </span>
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-primary"></div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest" title={category.id}>
                    Master Record ID: #{category.id}
                  </span>
                </div>
              </div>
              
              <div className="mr-8 flex items-center gap-4"> 
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition-all font-bold text-xs uppercase tracking-widest border border-rose-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Category
                </button>
                <Badge variant="outline" className="bg-white border-slate-200 text-slate-500 shadow-sm px-4 py-2 text-xs font-bold">
                  Inventory View
                </Badge>
              </div>
            </div>
          </SheetHeader>

        {/* Content Area */}
        <Tabs defaultValue="list" className="flex-1 flex flex-col overflow-hidden">
          <div className="px-10 flex justify-start items-center bg-white shrink-0 border-b border-slate-100">
            <TabsList className="bg-slate-100 p-1.5 my-4 rounded-xl">
              <TabsTrigger value="list" className="rounded-lg font-bold px-8 py-2.5 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all uppercase tracking-wider">
                Inventory Grid
              </TabsTrigger>
              <TabsTrigger 
                value="carousel" 
                className="rounded-lg font-bold px-8 py-2.5 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all uppercase tracking-wider"
                disabled={allProducts.length === 0}
              >
                Executive Showcase
              </TabsTrigger>
            </TabsList>
          </div>

          {/* List View */}
          <TabsContent value="list" className="flex-1 overflow-hidden m-0 p-0 bg-slate-50/50">
            <ScrollArea className="h-full p-8 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 max-w-[2000px] mx-auto pb-20">
                {allProducts.length > 0 ? (
                  allProducts.map((product) => (
                    <ProductItem
                      key={product.id}
                      product={product}
                      categoryName={category.name}
                      isDynamic={isDynamic}
                      onUpdate={(updated) => onProductUpdated(category.id, updated)}
                      onDelete={() => onProductDeleted(category.id, product.id)}
                    />
                  ))
                ) : (
                  <div className="col-span-full py-40 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-white">
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No Records Found in Category</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Carousel / Executive Showcase View */}
          <TabsContent value="carousel" className="flex-1 overflow-y-auto m-0 p-0 bg-white outline-none">
            <div className="relative flex items-center justify-center min-h-full px-16 py-12">
              <Carousel setApi={setApi} className="w-full max-w-5xl mx-auto">
                <CarouselContent>
                  {allProducts.map((product) => (
                    <CarouselItem key={product.id}>
                      <ExecutiveProductCard product={product} isDynamic={isDynamic} />
                    </CarouselItem>
                  ))}
                </CarouselContent>

                {/* Edge navigation arrows */}
                <CarouselPrevious className="
                  -left-14 w-12 h-12 rounded-full
                  bg-white hover:bg-slate-50 border border-slate-200
                  text-slate-500 hover:text-slate-900
                  shadow-md transition-all
                " />
                <CarouselNext className="
                  -right-14 w-12 h-12 rounded-full
                  bg-white hover:bg-slate-50 border border-slate-200
                  text-slate-500 hover:text-slate-900
                  shadow-md transition-all
                " />
              </Carousel>
            </div>
          </TabsContent>
        </Tabs>
        
        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
          <Button onClick={onClose} variant="outline" className="rounded-lg px-6 font-bold uppercase tracking-wider text-xs h-10 border-slate-300 text-slate-600 hover:bg-slate-100 shadow-sm">
            Close Drawer
          </Button>
        </div>
      </SheetContent>
    </Sheet>

    {showDeleteModal && (
      <ConfirmationModal
        title="Delete Category?"
        message={`Are you sure you want to delete "${category.name}"? This action cannot be undone.`}
        onConfirm={handleDeleteCategory}
        onCancel={() => setShowDeleteModal(false)}
      />
    )}
  </>
);
}
