"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useSession } from "next-auth/react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your email...");
  const router = useRouter();
  const { data: session, update } = useSession();

  useEffect(() => {
    // If the user is ALREADY verified in their session, just show success
    if (session?.user && (session.user as any).emailVerified) {
      setStatus("success");
      setMessage("Your email is already verified! Welcome back.");
      return;
    }

    if (!token) {
      setStatus("error");
      setMessage("No verification token found.");
      return;
    }

    const confirmEmail = async () => {
      try {
        const res = await fetch("/api/auth/verify-email/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        if (res.ok) {
          setStatus("success");
          setMessage("Your email has been verified! You can now access your dashboard.");
          await update();
        } else {
          // If verification fails but they are already verified, it's fine
          if (session?.user && (session.user as any).emailVerified) {
            setStatus("success");
            return;
          }
          const text = await res.text();
          setStatus("error");
          setMessage(text || "Invalid or expired token.");
        }
      } catch (error) {
        setStatus("error");
        setMessage("An error occurred during verification.");
      }
    };

    confirmEmail();
  }, [token, update, session]);

  return (
    <div className="min-h-screen bg-[#fbf8f8] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white p-10 rounded-[3rem] shadow-2xl shadow-brand-primary/10 border-4 border-white">
        <div className="mb-8 flex justify-center">
          <Image src="/MofuBrand.png" alt="Mofu Brand Logo" width={100} height={100} className="object-contain" />
        </div>

        {status === "loading" && (
          <div className="space-y-6">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#ae5d67] mx-auto"></div>
            <h1 className="text-2xl font-black text-[#0c0607] uppercase tracking-tight">{message}</h1>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-6 animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-emerald-100">
              <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-black text-[#0c0607] uppercase tracking-tight">Verified!</h1>
            <p className="text-[#7a6f70] font-medium leading-relaxed">{message}</p>
            <button
              onClick={() => router.push("/dashboard")}
              className="w-full bg-[#ae5d67] text-white px-6 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-primary/20 hover:bg-[#964d56] active:scale-95 transition-all"
            >
              Go to Dashboard
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-6 animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-rose-100">
              <svg className="w-10 h-10 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-3xl font-black text-[#0c0607] uppercase tracking-tight">Error</h1>
            <p className="text-rose-500 font-bold">{message}</p>
            <button
              onClick={() => router.push("/verify-pending")}
              className="w-full bg-slate-100 text-[#7a6f70] px-6 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all"
            >
              Back to Verification
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#fbf8f8] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ae5d67]"></div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
