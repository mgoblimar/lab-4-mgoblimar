"use client";

import { useState, useRef } from "react";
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
  image?: string | null;
  products: Product[];
}

interface CategoryRowViewProps {
  category: Category;
  isDynamic: boolean;
  onCategoryDeleted: (id: string) => void;
  onProductAdded: (categoryId: string, product: any) => void;
  onProductDeleted: (categoryId: string, productId: string) => void;
  onProductUpdated: (categoryId: string, updatedProduct: Product) => void;
}

export default function CategoryRowView({
  category,
  isDynamic,
  onCategoryDeleted,
  onProductAdded,
  onProductDeleted,
  onProductUpdated,
}: CategoryRowViewProps) {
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

  // Professional Data Aggregation
  const totalStock = category.products.reduce((acc, p) => acc + (p.stock || 0), 0);
  const totalValue = category.products.reduce((acc, p) => acc + ((p.price || 0) * (p.stock || 0)), 0);
  const lowStockCount = category.products.filter(p => (p.stock || 0) < 5).length;
  
  const displayImage = category.image || category.products.find(p => p.image)?.image;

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
    <>
      <div 
        onClick={() => setIsModalOpen(true)}
        className="group bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-6 hover:border-brand-primary/50 hover:shadow-md transition-all cursor-pointer overflow-hidden relative"
      >
        {/* Subtle hover accent line */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>

        {/* Precise Image Preview */}
        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100 shadow-sm">
          {displayImage ? (
            <img 
              src={displayImage} 
              alt={category.name} 
              className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-300 font-bold uppercase tracking-tighter bg-slate-50">
              No SKU
            </div>
          )}
        </div>

        {/* Primary Identity */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-primary transition-colors truncate">
            {category.name}
          </h3>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              {category.products.length} Products
            </span>
            <div className="w-1 h-1 rounded-full bg-slate-200"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              ID: {category.id.slice(-6)}
            </span>
          </div>
        </div>

        {/* Financials & Stock Logic (Desktop) */}
        <div className="hidden lg:flex gap-12 items-center px-10 border-x border-slate-100">
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Inventory Volume</p>
            <p className="text-base font-bold text-slate-700">{totalStock.toLocaleString()} Units</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Asset Valuation</p>
            <p className="text-base font-bold text-slate-700">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
          </div>
        </div>

        {/* Automated Status Labels */}
        <div className="w-32 text-right shrink-0 hidden sm:block">
          {category.products.length === 0 ? (
            <span className="inline-flex items-center px-3 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-500 uppercase tracking-wider">
              Empty Record
            </span>
          ) : lowStockCount > 0 ? (
            <div className="flex flex-col items-end">
              <span className="inline-flex items-center px-3 py-1 rounded-md text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 uppercase tracking-wider">
                Reorder Soon
              </span>
              <span className="text-[9px] font-bold text-amber-400 mt-1 uppercase">{lowStockCount} SKUs Critical</span>
            </div>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-wider">
              Optimized
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pr-2 shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsAdding(true);
            }}
            className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-brand-primary hover:text-white transition-all shadow-inner"
            title="Add SKU"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowDeleteModal(true);
            }}
            className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-white transition-all shadow-inner"
            title="Delete Category"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <CategoryDetailModal
        category={category}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isDynamic={isDynamic}
        onCategoryDeleted={onCategoryDeleted}
        onProductDeleted={onProductDeleted}
        onProductUpdated={onProductUpdated}
      />

      {/* Side Drawer for Adding Product */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={() => setIsAdding(false)}></div>
          
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-900">New Product</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-tighter mt-1">Category: {category.name}</p>
              </div>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Image Upload Block (Bulk) */}
              <div className="space-y-4">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Images (Bulk Upload)</label>
                  {isNameEmpty && <span className="text-[9px] font-bold text-brand-primary uppercase tracking-tighter animate-pulse">Enter name first to upload</span>}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border-2 border-slate-200 shadow-sm">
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
                    className={`aspect-square rounded-xl flex items-center justify-center transition-all group ${isNameEmpty ? 'bg-slate-50 border-2 border-slate-100 cursor-not-allowed' : 'bg-slate-50 border-2 border-dashed border-slate-200 cursor-pointer hover:border-brand-primary/50 hover:bg-brand-primary/5'}`}
                  >
                    {isUploading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-brand-primary"></div>
                    ) : (
                      <svg className={`w-6 h-6 transition-colors ${isNameEmpty ? 'text-slate-200' : 'text-slate-300 group-hover:text-brand-primary'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                    )}
                  </div>
                </div>
                <input type="file" ref={fileInputRef} hidden accept="image/*" multiple onChange={handleFileUpload} disabled={isNameEmpty} />
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input
                    autoFocus
                    className="w-full bg-slate-50 border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-brand-primary focus:bg-slate-100/50 transition-all font-bold text-slate-800"
                    value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Vintage Leather Jacket" required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Base Price ($)</label>
                    <input
                      type="number" step="0.01"
                      className="w-full bg-slate-50 border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-brand-primary focus:bg-slate-100/50 transition-all font-bold text-slate-800"
                      value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Initial Stock</label>
                    <input
                      type="number"
                      className="w-full bg-slate-50 border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-brand-primary focus:bg-slate-100/50 transition-all font-bold text-slate-800"
                      value={stock} onChange={e => setStock(e.target.value)} placeholder="0"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                  <textarea
                    className="w-full bg-slate-50 border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-brand-primary focus:bg-slate-100/50 transition-all font-medium text-slate-600 h-32 resize-none leading-relaxed"
                    value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the item's features, material, and condition..."
                  />
                </div>
              </div>
            </form>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-3">
              <button 
                type="button" 
                onClick={() => { setIsAdding(false); resetForm(); }} 
                className="flex-1 py-4 text-xs font-bold text-slate-500 hover:text-slate-700 transition-all uppercase tracking-[0.2em]"
              >
                Discard
              </button>
              
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <div className="flex-[2]" tabIndex={0}>
                    <button 
                      onClick={handleAddProduct}
                      disabled={isSubmitting || isUploading || isNameEmpty} 
                      className={`w-full py-4 rounded-xl text-xs font-black text-white bg-brand-primary hover:bg-brand-primary/90 disabled:opacity-30 shadow-xl transition-all uppercase tracking-[0.2em] ${isNameEmpty ? "pointer-events-none" : "pointer-events-auto"}`}
                    >
                      {isSubmitting ? "Processing..." : "Create Product"}
                    </button>
                  </div>
                </TooltipTrigger>
                {isNameEmpty && (
                  <TooltipContent side="top" sideOffset={10} className="bg-slate-900 text-white border-none font-bold text-xs p-3 rounded-xl z-[300]">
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
    </>
  );
}
