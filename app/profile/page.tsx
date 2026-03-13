"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import ConfirmationModal from "@/components/dashboard/ConfirmationModal";

interface UserProfile {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  hasPassword?: boolean;
}

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (profile?.hasPassword && !deletePassword) {
      setDeleteError("Password is required to confirm.");
      return;
    }

    setIsDeletingAccount(true);
    setDeleteError("");
    try {
      const res = await fetch("/api/profile/delete", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword || null })
      });

      if (res.ok) {
        await signOut({ callbackUrl: "/" });
      } else {
        const errorText = await res.text();
        setDeleteError(errorText || "Verification failed. Please check your password.");
      }
    } catch (error) {
      console.error("Deletion failed:", error);
      setDeleteError("An unexpected error occurred.");
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const uploadProfile = async (file: File) => {
    // Try to get userId from session first, then cookie (as in lab-4)
    const userId = session?.user?.id || document.cookie.split("session=")[1]?.split(";")[0];
    
    if (!userId) {
      console.error("User ID not found");
      return;
    }

    setIsUploading(true);
    try {
      // Generate a unique filename: userId/timestamp-originalName.ext
      const timestamp = Date.now();
      const fileExt = file.name.split('.').pop();
      const originalName = file.name.split('.').slice(0, -1).join('.').replace(/[^a-z0-9]/gi, '-').toLowerCase();
      const fileName = `${timestamp}-${originalName}.${fileExt}`;
      const filePath = `${userId}/${fileName}`; 

      const { error } = await supabase.storage
        .from("profile-lab-4-images")
        .upload(filePath, file, {
          upsert: false, 
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from("profile-lab-4-images")
        .getPublicUrl(filePath);

      // This updates the 'image' field in your Prisma User table
      const response = await fetch("/api/profile-image", {
        method: "POST",
        body: JSON.stringify({ image: publicUrl }),
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setProfile(prev => prev ? { ...prev, image: updatedUser.image } : updatedUser);
        
        // Sync NextAuth session if available
        if (session) {
          await update({
            ...session,
            user: {
              ...session?.user,
              image: updatedUser.image
            }
          });
        }
      }
    } catch (error) {
      console.error("Error uploading profile picture:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadProfile(file);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-primary-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-primary-light p-8 font-sans text-brand-dark">
      <div className="max-w-3xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-black text-brand-dark tracking-tight mb-2">
            Profile <span className="text-brand-primary">Settings</span>
          </h1>
          <p className="text-brand-dark/50 font-medium">Manage your personal information and profile picture.</p>
        </header>

        <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-brand-primary/5 border-4 border-white">
          <div className="flex flex-col items-center text-center gap-8">
            <div className="relative group">
              <div className="w-48 h-48 rounded-[3rem] overflow-hidden border-8 border-brand-primary/5 shadow-2xl relative bg-brand-primary/5">
                {profile?.image ? (
                  <img src={`${profile.image}${profile.image.includes('?t=') ? '' : `?t=${Date.now()}`}`} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-brand-primary font-black text-6xl">
                    {profile?.name?.[0] || session?.user?.name?.[0] || "U"}
                  </div>
                )}
                {isUploading && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-brand-primary"></div>
                  </div>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 bg-brand-primary text-white p-4 rounded-[1.5rem] shadow-xl hover:scale-110 active:scale-95 transition-all group-hover:rotate-12 border-4 border-white"
                disabled={isUploading}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
              />
            </div>

            <div className="space-y-4 w-full max-w-md">
              <div>
                <label className="text-[10px] font-black text-brand-dark/40 uppercase tracking-[0.2em] block mb-2">Display Name</label>   
                <div className="p-4 bg-brand-primary-light rounded-2xl border-2 border-white font-black text-brand-dark text-xl">
                  {profile?.name || session?.user?.name || "User Name"}
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-brand-dark/40 uppercase tracking-[0.2em] block mb-2">Email Address</label>  
                <div className="p-4 bg-brand-primary-light rounded-2xl border-2 border-white font-bold text-brand-dark/60">
                  {profile?.email || session?.user?.email || "email@example.com"}
                </div>
              </div>
              <div className="pt-4">
                <div className="inline-flex items-center gap-2 px-6 py-3 bg-brand-primary/10 rounded-2xl text-brand-primary font-black text-sm uppercase tracking-widest border-2 border-brand-primary/5">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Verified Store Owner
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="mt-12 bg-rose-50/50 rounded-[2.5rem] p-10 border-4 border-rose-100/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-black text-rose-600 uppercase tracking-tight mb-1">Danger Zone</h2>
              <p className="text-rose-600/60 font-medium text-sm">Once you delete your account, there is no going back. All your products, categories, and images will be permanently erased.</p>
            </div>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-8 py-4 bg-rose-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-rose-600/20 hover:bg-rose-700 active:scale-95 transition-all whitespace-nowrap"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {showDeleteModal && (
        <ConfirmationModal
          title="Delete your entire account?"
          message={profile?.hasPassword 
            ? "This will permanently delete your profile, all categories, and all products. Please enter your password to confirm." 
            : "This will permanently delete your profile, all categories, and all products. This action cannot be undone."
          }
          onConfirm={handleDeleteAccount}
          onCancel={() => {
            setShowDeleteModal(false);
            setDeletePassword("");
            setDeleteError("");
          }}
          showPasswordInput={!!profile?.hasPassword}
          passwordValue={deletePassword}
          onPasswordChange={setDeletePassword}
          error={deleteError}
        />
      )}

      {isDeletingAccount && (
        <div className="fixed inset-0 z-[300] bg-white/80 backdrop-blur-md flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-rose-600 mb-4"></div>
          <p className="font-black text-rose-600 uppercase tracking-[0.2em] animate-pulse">Wiping all data...</p>
        </div>
      )}
    </div>
  );
}
