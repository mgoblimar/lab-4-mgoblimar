"use client";

import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";

export default function VerifyPendingPage() {
  const { data: session } = useSession();
  const [isResending, setIsResending] = useState(false);
  const router = useRouter();

  // Auto-redirect if already verified
  useEffect(() => {
    if (session?.user && (session.user as any).emailVerified) {
      router.push("/dashboard");
    }
  }, [session, router]);

  const resendEmail = async () => {
    setIsResending(true);
    try {
      const res = await fetch("/api/auth/verify-email/send", { method: "POST" });
      if (res.ok) {
        toast.success("Verification email sent! Please check your inbox.");
      } else {
        const text = await res.text();
        toast.error(text || "Failed to resend email.");
      }
    } catch (error) {
      toast.error("An error occurred.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbf8f8] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white p-10 rounded-[3rem] shadow-2xl shadow-brand-primary/10 border-4 border-white animate-in zoom-in duration-300">
        <div className="mb-8 flex justify-center">
          <Image src="/MofuBrand.png" alt="Mofu Brand Logo" width={100} height={100} className="object-contain" />
        </div>
        
        <h1 className="text-3xl font-black text-[#0c0607] uppercase tracking-tight mb-4">Verify your account</h1>
        <p className="text-[#7a6f70] font-medium mb-8 leading-relaxed">
          Please verify your email address <strong>{session?.user?.email}</strong> to access the inventory dashboard.
        </p>

        <div className="space-y-4">
          <button
            onClick={resendEmail}
            disabled={isResending}
            className="w-full bg-[#ae5d67] text-white px-6 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-primary/20 hover:bg-[#964d56] active:scale-95 transition-all disabled:opacity-50"
          >
            {isResending ? "Sending..." : "Resend Verification Email"}
          </button>
          
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full bg-slate-50 text-[#7a6f70] px-6 py-4 rounded-2xl font-bold text-sm uppercase tracking-widest hover:bg-slate-100 active:scale-95 transition-all"
          >
            Sign out
          </button>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-100">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Inventory Manager / Security</p>
        </div>
      </div>
    </div>
  );
}
