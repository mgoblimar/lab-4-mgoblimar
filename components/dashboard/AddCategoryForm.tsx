"use client";

import { useState, useRef } from "react";
import { supabase } from "@/lib/supabase";

interface AddCategoryFormProps {
  onCategoryAdded: (category: any) => void;
  onClose?: () => void;
}

export default function AddCategoryForm({ onCategoryAdded, onClose }: AddCategoryFormProps) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File) => {
    setUploadError("");
    if (file.size > 2 * 1024 * 1024) {
      setUploadError("File must be under 2MB.");
      return;
    }

    setIsUploading(true);
    try {
      const timestamp = Date.now();
      const fileExt = file.name.split(".").pop();
      const originalName = file.name
        .split(".")
        .slice(0, -1)
        .join(".")
        .replace(/[^a-z0-9]/gi, "-")
        .toLowerCase();
      const filePath = `category/${timestamp}-${originalName}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from("product-lab-4-images")
        .upload(filePath, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from("product-lab-4-images")
        .getPublicUrl(data.path);

      setImage(publicUrl);
    } catch (err: any) {
      setUploadError("Upload failed. Check your connection and try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) uploadFile(file);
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
    } catch {
      // silently handle
    } finally {
      setIsSubmitting(false);
    }
  };

  const isNameEmpty = !name.trim();

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-[#e5dbdb] w-full max-w-md overflow-hidden">

      {/* Header */}
      <div className="bg-[#ae5d67] px-8 py-6 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-black text-[#ae5d67]/40 uppercase tracking-[0.2em] mb-0.5">Dashboard</p>
          <h3 className="text-xl font-black text-white tracking-tight">New Category</h3>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Body */}
      <div className="px-8 py-7 space-y-6">

        {/* Image Upload */}
        <div>
          <p className="text-[10px] font-black text-[#7a6f70] uppercase tracking-[0.15em] mb-3">
            Cover Image <span className="text-[#ae5d67]/60 normal-case font-bold tracking-normal">— optional</span>
          </p>

          <div
            onClick={() => !isUploading && fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`relative w-full h-44 rounded-2xl border-2 border-dashed cursor-pointer transition-all overflow-hidden
              ${dragOver
                ? "border-[#ae5d67] bg-[#ae5d67]/5 scale-[1.01]"
                : image
                  ? "border-[#ae5d67]/30 bg-transparent"
                  : "border-[#e5dbdb] bg-[#fbf8f8] hover:border-[#ae5d67]/50 hover:bg-[#ae5d67]/5"
              }`}
          >
            {image ? (
              <>
                <img src={image} alt="Category cover" className="w-full h-full object-cover" />
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-[#0c0607]/0 hover:bg-[#0c0607]/40 transition-all flex items-center justify-center group">
                  <span className="text-white text-xs font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all bg-[#ae5d67] px-4 py-2 rounded-xl">
                    Change Image
                  </span>
                </div>
              </>
            ) : isUploading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-[3px] border-[#ae5d67]/20 border-t-[#ae5d67] rounded-full animate-spin" />
                <p className="text-xs font-bold text-[#7a6f70]">Uploading…</p>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
                <div className="w-12 h-12 rounded-2xl bg-[#ae5d67]/10 flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#ae5d67]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-sm font-black text-[#0c0607]">
                    Drop image here or <span className="text-[#ae5d67] underline underline-offset-2">browse</span>
                  </p>
                  <p className="text-[10px] font-bold text-[#7a6f70] uppercase tracking-widest mt-1">
                    JPG · PNG · WEBP · Max 2MB
                  </p>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFileChange}
            />
          </div>

          {uploadError && (
            <p className="text-[11px] font-bold text-red-500 mt-2 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {uploadError}
            </p>
          )}
        </div>

        {/* Category Name */}
        <div>
          <label className="text-[10px] font-black text-[#7a6f70] uppercase tracking-[0.15em] block mb-2">
            Category Name <span className="text-[#ae5d67]">*</span>
          </label>
          <input
            autoFocus
            type="text"
            placeholder="e.g. Footwear, Electronics, Apparel…"
            className="w-full bg-[#fbf8f8] border-2 border-[#e5dbdb] focus:border-[#ae5d67] focus:bg-white px-4 py-3.5 rounded-2xl outline-none transition-all text-sm font-bold text-[#0c0607] placeholder:text-[#c4b8b9] placeholder:font-medium"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !isNameEmpty && handleSubmit(e as any)}
            disabled={isSubmitting}
          />
          {isNameEmpty && name !== "" && (
            <p className="text-[10px] font-bold text-[#ae5d67] mt-1.5 ml-1">Name cannot be empty.</p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-8 pb-7 flex gap-3">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3.5 rounded-2xl text-xs font-black text-[#7a6f70] bg-[#f0ebeb] hover:bg-[#e5dbdb] transition-all uppercase tracking-widest"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          onClick={handleSubmit}
          disabled={isSubmitting || isUploading || isNameEmpty}
          className="flex-1 py-3.5 rounded-2xl text-xs font-black text-white bg-[#ae5d67] hover:bg-[#9d4f59] disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-[#ae5d67]/20 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Creating…
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
              </svg>
              Create Category
            </>
          )}
        </button>
      </div>
    </div>
  );
}
