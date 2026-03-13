"use client";

import { useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AddCategoryFormProps {
  onCategoryAdded: (category: any) => void;
  onClose?: () => void;
}

export default function AddCategoryForm({ onCategoryAdded, onClose }: AddCategoryFormProps) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const timestamp = Date.now();
      const fileExt = file.name.split('.').pop();
      const originalName = file.name.split('.').slice(0, -1).join('.').replace(/[^a-z0-9]/gi, '-').toLowerCase();
      const fileName = `${timestamp}-${originalName}.${fileExt}`;
      const filePath = `category/${fileName}`;

      const { data, error } = await supabase.storage
        .from('product-lab-4-images')
        .upload(filePath, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('product-lab-4-images')
        .getPublicUrl(data.path);

      setImage(publicUrl);
    } catch (error: any) {
      console.error('Upload error:', error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, image }),
      });

      if (response.ok) {
        const newCategory = await response.json();
        onCategoryAdded(newCategory);
        setName("");
        setImage("");
      }
    } catch (error) {
      console.error("Failed to add category:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isNameEmpty = !name.trim();

  return (
    <div className="bg-white p-8 rounded-3xl shadow-2xl border-4 border-[#ae5d67]/10 max-w-md w-full animate-in zoom-in duration-300">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-black text-[#0c0607] leading-tight">New Category</h3>
          <p className="text-xs font-bold text-[#7a6f70] uppercase tracking-widest mt-1">Organize your inventory</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-2 bg-[#fbf8f8] text-[#7a6f70] hover:text-[#0c0607] hover:bg-[#f0ebeb] rounded-full transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Image Upload */}
        <div className="flex flex-col items-center gap-4">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-32 h-32 rounded-2xl bg-[#fbf8f8] border-4 border-dashed border-[#e5dbdb] flex items-center justify-center cursor-pointer hover:border-[#ae5d67]/50 hover:bg-[#ae5d67]/5 transition-all overflow-hidden relative group"
          >
            {image ? (
              <img src={image} className="w-full h-full object-cover" alt="Category" />
            ) : (
              <div className="text-center p-4">
                {isUploading ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#ae5d67] mx-auto"></div>
                ) : (
                  <>
                    <svg className="w-8 h-8 text-[#e5dbdb] mx-auto group-hover:text-[#ae5d67] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-[10px] font-black text-[#e5dbdb] uppercase tracking-widest mt-2">Upload Cover</p>
                  </>
                )}
              </div>
            )}
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleFileUpload} />
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-[#0c0607]">Category Display Image</p>
            <p className="text-[10px] text-[#7a6f70] mt-1 uppercase tracking-widest">JPG or PNG. Max 2MB.</p>
          </div>
        </div>

        <div>
          <label className="text-[10px] font-black text-[#7a6f70] uppercase tracking-widest block mb-2 ml-1">Category Name</label>
          <input
            autoFocus
            type="text"
            placeholder="e.g. Footwear, Electronics..."
            className="w-full bg-[#fbf8f8] border-b-4 border-transparent p-4 rounded-t-2xl outline-none focus:border-[#ae5d67] focus:bg-white transition-all text-sm font-bold text-[#0c0607] shadow-inner"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
        
        <div className="flex gap-4 pt-4">
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <div className="flex-1" tabIndex={0}>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploading || isNameEmpty}
                  className={`w-full py-4 rounded-2xl text-xs font-black text-white bg-[#ae5d67] hover:bg-[#ae5d67]/90 shadow-xl shadow-[#ae5d67]/10 transition-all disabled:opacity-30 uppercase tracking-[0.2em] ${isNameEmpty ? "pointer-events-none" : "pointer-events-auto"}`}
                >
                  {isSubmitting ? "Finalizing..." : "Create Category"}
                </button>
              </div>
            </TooltipTrigger>
            {isNameEmpty && (
              <TooltipContent side="top" sideOffset={10} className="bg-[#0c0607] text-white border-none font-bold text-xs p-3 rounded-xl z-[300]">
                <p>Please fill up the category name first</p>
              </TooltipContent>
            )}
          </Tooltip>
        </div>
      </form>
    </div>
  );
}
