"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const register = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (res.ok) {
        router.push("/login");
      } else {
        const data = await res.json();
        setEmail("");
        setPassword("");
        setError(data.message || "Something went wrong. Please try again.");
        setIsSubmitting(false);
      }
    } catch (err) {
      setError("An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-primary-light flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl shadow-brand-primary/10 p-10 border-2 border-brand-primary/10">
        <div className="mb-6 flex justify-center">
           <Image src="/MofuBrand.png" alt="Mofu Brand Logo" width={80} height={80} className="object-contain" />
        </div>
        
        <h1 className="text-3xl font-black text-brand-dark mb-2 text-center">Join Store Dash</h1>
        <p className="text-brand-dark/50 font-medium mb-8 text-center text-sm uppercase tracking-widest">Create your business account</p>

        <form onSubmit={register} className="space-y-4 mb-8">
          <div>
            <label className="text-[10px] font-black text-brand-dark/40 uppercase tracking-[0.2em] block mb-2 px-1">Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-4 bg-brand-primary-light rounded-2xl border-2 border-transparent focus:border-brand-primary focus:bg-white outline-none transition-all font-bold text-brand-dark"
              required
            />
          </div>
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
            <p className="text-rose-500 text-xs font-black uppercase tracking-tighter bg-rose-50 p-3 rounded-xl border border-rose-100">
              {error}
            </p>
          )}

          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-brand-primary text-white px-6 py-4 rounded-2xl font-black text-lg shadow-xl shadow-brand-primary/20 hover:opacity-90 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:scale-100"
          >
            {isSubmitting ? "Creating Account..." : "Register Now"}
          </button>
        </form>

        <p className="text-center text-sm text-brand-dark/40 font-bold">
          Already have an account?{" "}
          <a href="/login" className="text-brand-primary hover:underline font-black">Sign In</a>
        </p>
      </div>
    </div>
  );
}
