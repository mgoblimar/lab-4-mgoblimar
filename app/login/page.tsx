"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        if (res.error === "EmailNotVerified") {
          // Redirect to verification page so they can resend the email
          router.push(`/verify-email?email=${encodeURIComponent(email)}`);
          return;
        }
        setEmail("");
        setPassword("");
        setError("Invalid credentials");
        setIsSubmitting(false);
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      setError("An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  const googleAuthHandler = async () => {
    await signIn("google", { callbackUrl: "/dashboard" });
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-primary-light">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-primary-light flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl shadow-brand-primary/10 p-10 border-2 border-brand-primary/10">
        <div className="mb-6 flex justify-center">
           <Image src="/MofuBrand.png" alt="Mofu Brand Logo" width={80} height={80} className="object-contain" />
        </div>
        
        <h1 className="text-3xl font-black text-brand-dark mb-2 text-center">Welcome Back</h1>
        <p className="text-brand-dark/50 font-medium mb-8 text-center text-sm uppercase tracking-widest">Sign in to your account</p>

        <form onSubmit={handleLogin} className="space-y-4 mb-8">
          <div>
            <label className="text-[10px] font-black text-brand-dark/40 uppercase tracking-[0.2em] block mb-2 px-1">Email Address</label>
            <input
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 bg-brand-primary-light rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white outline-none transition-all font-bold text-brand-dark"
              required
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-brand-dark/40 uppercase tracking-[0.2em] block mb-2 px-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 bg-brand-primary-light rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white outline-none transition-all font-bold text-brand-dark pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-dark/30 hover:text-brand-primary transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-rose-500 text-xs font-black uppercase tracking-tighter bg-rose-50 p-3 rounded-xl border border-rose-100 animate-shake">
              {error}
            </p>
          )}

          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-brand-primary text-white px-6 py-4 rounded-2xl font-black text-lg shadow-xl shadow-brand-primary/20 hover:opacity-90 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:scale-100"
          >
            {isSubmitting ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-brand-accent"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase font-black">
            <span className="bg-white px-4 text-brand-dark/20 tracking-[0.3em]">OR</span>
          </div>
        </div>

        <button 
          onClick={googleAuthHandler}
          className="w-full bg-white text-brand-dark px-6 py-4 rounded-2xl font-black text-sm shadow-xl shadow-brand-primary/5 border-2 border-brand-accent hover:bg-brand-primary-light transition-all flex items-center justify-center gap-3 uppercase tracking-widest hover:scale-[1.02] active:scale-95"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.43-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Google Identity
        </button>

        <p className="mt-10 text-center text-sm text-brand-dark/40 font-bold">
          Don't have an account?{" "}
          <a href="/signup" className="text-brand-primary hover:underline font-black">Create Account</a>
        </p>
      </div>
    </div>
  );
}
