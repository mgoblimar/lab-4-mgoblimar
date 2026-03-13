"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const isDashboardActive = pathname.startsWith("/dashboard");
  const isProfileActive = pathname.startsWith("/profile");

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-40 px-6 h-16 flex items-center">
      <div className="w-full max-w-[1800px] mx-auto flex items-center justify-between">
        
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="group-hover:opacity-80 transition-opacity">
            <Image src="/MofuBrand.png" alt="Mofu Brand Logo" width={40} height={40} className="object-contain" />
          </div>
          <span className="text-2xl font-black text-slate-900 tracking-tight hidden md:block">
            Store<span className="text-primary">Dash</span>
          </span>
        </Link>

        {/* Navigation & Actions */}
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className={`text-xs font-bold uppercase tracking-widest transition-colors px-4 py-2 rounded-md ${
              isDashboardActive 
                ? "text-primary bg-primary/10" 
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            Dashboard
          </Link>

          {/* Separator */}
          <div className="w-px h-6 bg-slate-200 mx-2 hidden sm:block"></div>

          {session ? (
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-900 leading-none">
                  {session.user?.name || "System Admin"}
                </p>
                <button
                  onClick={handleLogout}
                  className="text-[10px] font-bold text-slate-400 hover:text-rose-500 transition-colors uppercase tracking-widest mt-1"
                >
                  Logout
                </button>
              </div>
              
              <Link 
                href="/profile"
                className={`relative w-10 h-10 rounded-lg overflow-hidden border-2 transition-all ${
                  isProfileActive ? "border-primary" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {session.user?.image ? (
                  <img
                    src={session.user.image}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                    <span className="text-slate-400 font-bold text-sm uppercase">
                      {session.user?.name?.[0] || "A"}
                    </span>
                  </div>
                )}
              </Link>
            </div>
          ) : (
            <Button asChild variant="default" className="rounded-md text-xs font-bold uppercase tracking-widest px-6 h-9">
              <Link href="/login">Authenticate</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
