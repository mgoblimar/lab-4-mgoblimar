"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

import Image from "next/image";

export default function LandingPage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-primary-light">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-primary-light flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-2xl w-full">
        <div className="mb-8 animate-bounce">
          <Image src="/MofuBrand.png" alt="Mofu Brand Logo" width={120} height={120} className="object-contain mx-auto" />
        </div>
        
        <h1 className="text-6xl font-black text-brand-dark tracking-tight mb-4">
          Store <span className="text-brand-primary">Dash</span>
        </h1>
        <p className="text-xl text-brand-dark/50 font-medium mb-12">
          The professional inventory management system for modern retailers.
          Organize, track, and scale your business with ease.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {status === "authenticated" ? (
            <Link href="/dashboard" className="px-10 py-5 bg-brand-primary text-white rounded-3xl font-black text-lg shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="px-10 py-5 bg-brand-primary text-white rounded-3xl font-black text-lg shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all">
                Sign In
              </Link>
              <Link href="/signup" className="px-10 py-5 bg-white text-brand-dark rounded-3xl font-black text-lg shadow-xl shadow-brand-primary/5 border-2 border-brand-accent hover:bg-brand-primary-light transition-all">
                Create Account
              </Link>
            </>
          )}
        </div>

        {status === "authenticated" && (
          <p className="mt-6 text-sm font-bold text-brand-dark/40">
            Logged in as <span className="text-brand-primary">{session?.user?.email}</span>
          </p>
        )}

        <p className="mt-16 text-xs font-black text-brand-dark/20 uppercase tracking-[0.3em]">
          Powered by Next.js & Supabase
        </p>
      </div>
    </div>
  );
}
