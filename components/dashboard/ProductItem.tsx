"use client";

import { useState, useRef, useEffect } from "react";
import ConfirmationModal from "./ConfirmationModal";
import { supabase } from "@/lib/supabase";

import ProductGallery from "./ProductGallery";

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

interface ProductItemProps {
  product: Product;
  categoryName: string;
  isDynamic: boolean;
  onUpdate?: (updatedProduct: Product) => void;
  onDelete: () => void;
}

export default function ProductItem({ product, categoryName, isDynamic, onUpdate, onDelete }: ProductItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  const [localProduct, setLocalProduct] = useState(product);
  
  // Form states
  const [name, setName] = useState(localProduct.name);
  const [price, setPrice] = useState(localProduct.price?.toString() || "");
  const [stock, setStock] = useState(localProduct.stock?.toString() || "");
  const [description, setDescription] = useState(localProduct.description || "");
  const [images, setImages] = useState<string[]>(localProduct.images || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync images if localProduct changes
  useEffect(() => {
    setLocalProduct(product);
    setName(product.name);
    setPrice(product.price?.toString() || "");
    setStock(product.stock?.toString() || "");
    setDescription(product.description || "");
    setImages(product.images || []);
  }, [product]);

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/product/${product.id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        onDelete();
      }
    } catch (error) {
      console.error("Failed to delete product:", error);
    }
  };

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
        const sanitizedCategory = categoryName.replace(/[^a-z0-9]/gi, '-').toLowerCase();
        const sanitizedProduct = name.replace(/[^a-z0-9]/gi, '-').toLowerCase();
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
      console.error('Error uploading images:', error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/product/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: price === "" ? null : parseFloat(price),
          stock: stock === "" ? 0 : parseInt(stock),
          description,
          images, // This will also update 'image' via the API
        }),
      });
      if (response.ok) {
        const updated = await response.json();
        setLocalProduct(updated);
        onUpdate?.(updated);
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Failed to update product:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Auto-cycling state for the list view
  const [listIdx, setListIdx] = useState(0);
  useEffect(() => {
    if (!isDynamic || localProduct.images?.length <= 1) {
      setListIdx(0);
      return;
    }
    const interval = setInterval(() => {
      setListIdx((prev) => (prev + 1) % localProduct.images.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [localProduct.images, isDynamic]);

  return (
    <>
      <div className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors group">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-slate-100 flex-shrink-0 overflow-hidden border border-slate-200">
            {localProduct.images && localProduct.images.length > 0 ? (
              <img src={localProduct.images[listIdx]} alt="" className="w-full h-full object-cover transition-opacity duration-500" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                No Img
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-700 truncate">{localProduct.name}</p>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest">${localProduct.price || "0.00"}</span>
              <span className="text-[10px] text-slate-300">•</span>
              <span className={`text-[10px] font-bold ${localProduct.stock && localProduct.stock > 0 ? 'text-slate-400' : 'text-rose-400'} uppercase tracking-widest`}>
                {localProduct.stock || 0} In Stock
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/5 rounded-lg transition-all"
            title="Edit Product"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M18.364 5.636l-3.536 3.536m0 0l-1.414-1.414m1.414 1.414L11.828 15.172l-3.536.884.884-3.536 7.072-7.072z" />
            </svg>
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
            title="Delete Product"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Side Drawer for Editing Product */}
      {isEditing && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={() => setIsEditing(false)}></div>
          
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-900">Edit Item</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-tighter mt-1">{localProduct.name}</p>
              </div>
              <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleUpdate} className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Product Gallery Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Gallery</label>
                  {!name.trim() && <span className="text-[9px] font-bold text-brand-primary uppercase tracking-tighter animate-pulse">Name required to upload</span>}
                </div>
                <ProductGallery 
                  images={images} 
                  onImagesChange={setImages} 
                  autoCycle={isDynamic}
                />
                
                <div 
                  onClick={() => name.trim() && fileInputRef.current?.click()}
                  className={`w-full py-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all group ${!name.trim() ? 'bg-slate-50 border-slate-100 cursor-not-allowed' : 'bg-slate-50 border-dashed border-slate-200 cursor-pointer hover:border-brand-primary/50 hover:bg-brand-primary/5'}`}
                >
                  {isUploading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-primary"></div>
                  ) : (
                    <>
                      <svg className={`w-6 h-6 transition-colors ${!name.trim() ? 'text-slate-200' : 'text-slate-300 group-hover:text-brand-primary'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                      </svg>
                      <span className={`text-[10px] font-bold uppercase tracking-widest mt-2 transition-colors ${!name.trim() ? 'text-slate-300' : 'text-slate-400 group-hover:text-brand-primary'}`}>Add Images (Bulk Upload)</span>
                    </>
                  )}
                  <input type="file" ref={fileInputRef} hidden accept="image/*" multiple onChange={handleFileUpload} disabled={!name.trim()} />
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Name</label>
                  <input
                    autoFocus
                    className="w-full bg-slate-50 border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-brand-primary focus:bg-slate-100/50 transition-all font-bold text-slate-800"
                    value={name} onChange={e => setName(e.target.value)} placeholder="Product name" required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Price ($)</label>
                    <input
                      type="number" step="0.01"
                      className="w-full bg-slate-50 border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-brand-primary focus:bg-slate-100/50 transition-all font-bold text-slate-800"
                      value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stock Level</label>
                    <input
                      type="number"
                      className="w-full bg-slate-50 border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-brand-primary focus:bg-slate-100/50 transition-all font-bold text-slate-800"
                      value={stock} onChange={e => setStock(e.target.value)} placeholder="0"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Notes & Description</label>
                  <textarea
                    className="w-full bg-slate-50 border-b-2 border-transparent p-3 rounded-t-lg text-sm outline-none focus:border-brand-primary focus:bg-slate-100/50 transition-all font-medium text-slate-600 h-32 resize-none leading-relaxed"
                    value={description} onChange={e => setDescription(e.target.value)} placeholder="Detailed info..."
                  />
                </div>
              </div>
            </form>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-3">
              <button 
                type="button" 
                onClick={() => setIsEditing(false)} 
                className="flex-1 py-4 text-xs font-bold text-slate-500 hover:text-slate-700 transition-all uppercase tracking-[0.2em]"
              >
                Discard
              </button>
              <button 
                onClick={handleUpdate}
                disabled={isSubmitting || isUploading || !name.trim()} 
                className="flex-[2] py-4 rounded-xl text-xs font-black text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 shadow-xl transition-all uppercase tracking-[0.2em]"
              >
                {isSubmitting ? "Syncing..." : "Update Item"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <ConfirmationModal
          title="Delete Product?"
          message={`Delete "${localProduct.name}"?`}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </>
  );
}
