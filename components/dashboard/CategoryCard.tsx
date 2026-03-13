"use client";

import { useState, useRef } from "react";
import ProductItem from "./ProductItem";
import CategoryDetailModal from "./CategoryDetailModal";
import ConfirmationModal from "./ConfirmationModal";
import { supabase } from "@/lib/supabase";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Product {
  id: string;
  name: string;
  categoryId: string;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
  image?: string | null;
  images: string[];
}

interface Category {
  id: string;
  name: string;
  products: Product[];
}

interface CategoryCardProps {
  category: Category;
  isDynamic: boolean;
  onCategoryDeleted: (id: string) => void;
  onProductAdded: (categoryId: string, product: any) => void;
  onProductDeleted: (categoryId: string, productId: string) => void;
  onProductUpdated?: (categoryId: string, updatedProduct: Product) => void;
}

export default function CategoryCard({
  category,
  isDynamic,
  onCategoryDeleted,
  onProductAdded,
  onProductDeleted,
  onProductUpdated,
}: CategoryCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // New Product Form States
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const newImageUrls: string[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const timestamp = Date.now();
        const fileExt = file.name.split('.').pop();
        const fileName = `${timestamp}-${i}.${fileExt}`;
        
        // Dynamic Pathing: products/category-name/product-name/
        const sanitizedCategory = category.name.replace(/[^a-z0-9]/gi, '-').toLowerCase();
        const sanitizedProduct = name.replace(/[^a-z0-9]/gi, '-').toLowerCase() || "unnamed-product";
        const filePath = `products/${sanitizedCategory}/${sanitizedProduct}/${fileName}`;

        const { data, error } = await supabase.storage
          .from('product-lab-4-images')
          .upload(filePath, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('product-lab-4-images')
          .getPublicUrl(data.path);
        
        newImageUrls.push(publicUrl);
      }

      setImages(prev => [...prev, ...newImageUrls]);
    } catch (error: any) {
      console.error('Upload error:', error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = async (imgUrl: string) => {
    try {
      const parts = imgUrl.split('product-lab-4-images/');
      if (parts.length > 1) {
        const path = parts[1].split('?')[0];
        await supabase.storage.from('product-lab-4-images').remove([path]);
      }
      setImages(prev => prev.filter(img => img !== imgUrl));
    } catch (error) {
      console.error("Failed to delete image from storage:", error);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name, 
          categoryId: category.id,
          price: price === "" ? null : parseFloat(price),
          stock: stock === "" ? 0 : parseInt(stock),
          description,
          images
        }),
      });

      if (response.ok) {
        const newProduct = await response.json();
        onProductAdded(category.id, newProduct);
        resetForm();
        setIsAdding(false);
      }
    } catch (error) {
      console.error("Failed to add product:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName("");
    setPrice("");
    setStock("");
    setDescription("");
    setImages([]);
  };

  const handleDeleteCategory = async () => {
    try {
      const response = await fetch(`/api/category/${category.id}`, { method: "DELETE" });
      if (response.ok) onCategoryDeleted(category.id);
    } catch (error) {
      console.error("Failed to delete category:", error);
    }
  };

  const isNameEmpty = !name.trim();

  return (
    <div className="bg-white rounded-2xl border border-[#e5dbdb] shadow-sm flex flex-col h-fit hover:shadow-md transition-all duration-300 overflow-hidden">
      {/* Card Header */}
      <div 
        onClick={() => setIsModalOpen(true)}
        className="px-6 py-4 border-b border-[#fbf8f8] flex justify-between items-center bg-[#fbf8f8]/30 cursor-pointer group/header"
      >
        <h2 className="font-bold text-[#0c0607] truncate pr-4 group-hover/header:text-[#ae5d67] transition-colors">{category.name}</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowDeleteModal(true);
          }}
          className="p-1.5 text-[#e5dbdb] hover:text-[#ae5d67] hover:bg-[#ae5d67]/5 rounded-md transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Product List */}
      <div className="p-2 space-y-0.5">
        {category.products && category.products.length > 0 ? (
          category.products.map((product) => (
            <ProductItem
              key={product.id}
              product={product}
              categoryName={category.name}
              isDynamic={isDynamic}
              onUpdate={(updated) => onProductUpdated?.(category.id, updated)}
              onDelete={() => onProductDeleted(category.id, product.id)}
            />
          ))
        ) : (
          <div className="py-10 text-center">
            <p className="text-[10px] text-[#7a6f70] font-bold uppercase tracking-widest">No Items</p>
          </div>
        )}
        
        {/* Ghost Row Trigger */}
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full flex items-center gap-3 p-3 rounded-lg border-2 border-dashed border-transparent hover:border-[#e5dbdb] hover:bg-[#fbf8f8] text-[#7a6f70] hover:text-[#0c0607] transition-all group"
        >
          <div className="w-8 h-8 rounded bg-[#fbf8f8] group-hover:bg-white flex items-center justify-center border border-[#e5dbdb] transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <span className="text-xs font-bold uppercase tracking-widest">Add New Item</span>
        </button>
      </div>

      <CategoryDetailModal
        category={category}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCategoryDeleted={onCategoryDeleted}
        onProductDeleted={onProductDeleted}
        onProductUpdated={(catId, updatedProduct) => onProductUpdated?.(catId, updatedProduct)}
      />

      {/* Side Drawer for Adding Product */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-[#0c0607]/40 backdrop-blur-sm transition-opacity" onClick={() => setIsAdding(false)}></div>
          
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-8 border-b border-[#fbf8f8] flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-[#0c0607]">New Product</h3>
                <p className="text-xs text-[#7a6f70] font-bold uppercase tracking-tighter mt-1">Category: {category.name}</p>
              </div>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-[#fbf8f8] rounded-full transition-colors text-[#7a6f70]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Image Upload Block (Bulk) */}
              <div className="space-y-4">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[10px] font-black text-[#7a6f70] uppercase tracking-widest">Images (Bulk Upload)</label>
                  {isNameEmpty && <span className="text-[9px] font-bold text-[#ae5d67] uppercase tracking-tighter animate-pulse">Enter name first to upload</span>}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border-2 border-[#e5dbdb] shadow-sm">
                      <img src={img} className="w-full h-full object-cover" alt="" />
                      <button 
                        type="button"
                        onClick={() => handleRemoveImage(img)}
                        className="absolute top-1 right-1 p-1.5 bg-rose-500 text-white rounded-md shadow-lg hover:bg-rose-600 transition-all z-10"
                        title="Remove Image"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                  <div 
                    onClick={() => !isNameEmpty && fileInputRef.current?.click()}
                    className={`aspect-square rounded-xl flex items-center justify-center transition-all group ${isNameEmpty ? 'bg-slate-50 border-2 border-slate-100 cursor-not-allowed' : 'bg-[#fbf8f8] border-2 border-dashed border-[#e5dbdb] cursor-pointer hover:border-[#ae5d67]/50 hover:bg-[#ae5d67]/5'}`}
                  >
                    {isUploading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#ae5d67]"></div>
                    ) : (
                      <svg className={`w-6 h-6 transition-colors ${isNameEmpty ? 'text-slate-200' : 'text-[#e5dbdb] group-hover:text-[#ae5d67]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                    )}
                  </div>
                </div>
                <input type="file" ref={fileInputRef} hidden accept="image/*" multiple onChange={handleFileUpload} disabled={isNameEmpty} />
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#7a6f70] uppercase tracking-widest ml-1">Full Name</label>
                  <input
                    autoFocus
                    className="w-full bg-[#fbf8f8] border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-[#ae5d67] focus:bg-[#f0ebeb]/50 transition-all font-bold text-[#0c0607]"
                    value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Vintage Leather Jacket" required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-[#7a6f70] uppercase tracking-widest ml-1">Base Price ($)</label>
                    <input
                      type="number" step="0.01"
                      className="w-full bg-[#fbf8f8] border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-[#ae5d67] focus:bg-[#f0ebeb]/50 transition-all font-bold text-[#0c0607]"
                      value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-[#7a6f70] uppercase tracking-widest ml-1">Initial Stock</label>
                    <input
                      type="number"
                      className="w-full bg-[#fbf8f8] border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-[#ae5d67] focus:bg-[#f0ebeb]/50 transition-all font-bold text-[#0c0607]"
                      value={stock} onChange={e => setStock(e.target.value)} placeholder="0"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#7a6f70] uppercase tracking-widest ml-1">Description</label>
                  <textarea
                    className="w-full bg-[#fbf8f8] border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-[#ae5d67] focus:bg-[#f0ebeb]/50 transition-all font-medium text-[#7a6f70] h-32 resize-none leading-relaxed"
                    value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the item's features, material, and condition..."
                  />
                </div>
              </div>
            </form>

            <div className="p-8 bg-[#fbf8f8] border-t border-[#e5dbdb] flex gap-3">
              <button 
                type="button" 
                onClick={() => { setIsAdding(false); resetForm(); }} 
                className="flex-1 py-4 text-xs font-bold text-[#7a6f70] hover:text-[#0c0607] transition-all uppercase tracking-[0.2em]"
              >
                Discard
              </button>
              
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <div className="w-full">
                    <button 
                      onClick={handleAddProduct}
                      disabled={isSubmitting || isUploading || isNameEmpty} 
                      className={`w-full py-4 rounded-xl text-xs font-black text-white bg-[#ae5d67] hover:bg-[#ae5d67]/90 disabled:opacity-30 shadow-xl transition-all uppercase tracking-[0.2em] ${isNameEmpty ? "pointer-events-none" : "pointer-events-auto"}`}
                    >
                      {isSubmitting ? "Processing..." : "Create Product"}
                    </button>
                  </div>
                </TooltipTrigger>
                {isNameEmpty && (
                  <TooltipContent side="top" sideOffset={10} className="bg-[#0c0607] text-white border-none font-bold text-xs p-3 rounded-xl z-[300]">
                    <p>Please fill up the product name first</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <ConfirmationModal
          title="Delete Category?"
          message={`Are you sure you want to delete "${category.name}"?`}
          onConfirm={handleDeleteCategory}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
}
