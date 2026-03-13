"use client";

import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";

interface ProductGalleryProps {
  images: string[];
  onImagesChange: (newImages: string[]) => void;
  autoCycle?: boolean;
}

export default function ProductGallery({ images, onImagesChange, autoCycle = false }: ProductGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // Auto-cycling logic
  useEffect(() => {
    if (!autoCycle || images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [autoCycle, images.length]);

  const handleDeleteImage = async (imageUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleting(imageUrl);
    try {
      // 1. Remove from Supabase storage
      const parts = imageUrl.split('product-lab-4-images/');
      if (parts.length > 1) {
        const path = parts[1].split('?')[0];
        await supabase.storage.from('product-lab-4-images').remove([path]);
      }

      // 2. Update local state / database
      const newImages = images.filter((img) => img !== imageUrl);
      onImagesChange(newImages);
    } catch (error) {
      console.error("Failed to delete image:", error);
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Main Preview / Trigger for Expanded View */}
      <div 
        className="relative aspect-square rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden cursor-pointer group shadow-sm"
        onClick={() => setIsLightboxOpen(true)}
      >
        {images.length > 0 ? (
          <img 
            src={images[currentIndex]} 
            alt={`Product preview ${currentIndex + 1}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-bold text-white uppercase tracking-widest">
            {currentIndex + 1} / {images.length}
          </div>
        )}

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="bg-white/90 px-4 py-2 rounded-full text-xs font-bold text-slate-900 shadow-xl">Expand Gallery</span>
        </div>
      </div>

      {/* Thumbnails with delete option */}
      <div className="grid grid-cols-4 gap-2">
        {images.map((img, idx) => (
          <div 
            key={img} 
            className={`relative aspect-square rounded-lg border-2 transition-all cursor-pointer overflow-hidden group/thumb ${idx === currentIndex ? 'border-brand-primary' : 'border-transparent opacity-80 hover:opacity-100'}`}
            onClick={() => setCurrentIndex(idx)}
          >
            <img src={img} alt="" className="w-full h-full object-cover" />
            <button
              onClick={(e) => handleDeleteImage(img, e)}
              disabled={isDeleting === img}
              className="absolute top-1 right-1 p-1.5 bg-rose-500 text-white rounded-md shadow-lg transition-all hover:bg-rose-600 z-10"
              title="Delete Image"
            >
              {isDeleting === img ? (
                <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Expanded Lightbox */}
      <Dialog open={isLightboxOpen} onOpenChange={setIsLightboxOpen}>
        <DialogContent className="max-w-4xl bg-slate-900 border-none p-0 overflow-hidden text-white flex flex-col h-[80vh]">
          <div className="relative flex-1 flex items-center justify-center bg-black/40">
            <img 
              src={images[currentIndex]} 
              alt="Full view" 
              className="max-h-full max-w-full object-contain"
            />
            
            {/* Delete button in Lightbox */}
            <button
              onClick={(e) => {
                handleDeleteImage(images[currentIndex], e);
                if (images.length <= 1) setIsLightboxOpen(false);
              }}
              className="absolute top-6 left-6 p-3 bg-rose-500/20 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition-all border border-rose-500/20 flex items-center gap-2 font-bold text-xs uppercase tracking-widest backdrop-blur-md"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete Photo
            </button>

            <button 
              onClick={() => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)}
              className="absolute left-4 p-4 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button 
              onClick={() => setCurrentIndex((prev) => (prev + 1) % images.length)}
              className="absolute right-4 p-4 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          
          <div className="p-6 bg-slate-900/90 backdrop-blur-xl flex items-center justify-between border-t border-white/10">
            <div>
              <p className="font-bold text-lg">Product Image Gallery</p>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Image {currentIndex + 1} of {images.length}</p>
            </div>
            <div className="flex gap-2">
              {images.map((img, idx) => (
                <div 
                  key={`thumb-${img}`}
                  className={`w-12 h-12 rounded-lg border-2 transition-all cursor-pointer overflow-hidden ${idx === currentIndex ? 'border-brand-primary scale-110 shadow-lg' : 'border-white/10 opacity-50 hover:opacity-100'}`}
                  onClick={() => setCurrentIndex(idx)}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
