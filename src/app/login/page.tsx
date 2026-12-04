"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "true";
  const reset = searchParams.get("reset") === "true";
  const rawCallback = searchParams.get("callbackUrl") || "/";
  // Prevent open redirect: only allow relative paths starting with single '/'
  const callbackUrl =
    rawCallback.startsWith("/") && !rawCallback.startsWith("//")
      ? rawCallback
      : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      if (typeof window !== "undefined" && data.user?.name) {
        localStorage.setItem("Picksy-seller-name", data.user.name);
        localStorage.setItem("picksy-seller-name", data.user.name);
        window.dispatchEvent(new Event("picksy-auth-changed"));
      }

      // Full navigation ensures the browser sends the new session cookie to middleware/proxy
      window.location.assign(callbackUrl);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-[#171326] border border-[#302641] rounded-2xl p-6 sm:p-8 shadow-[0_0_40px_-15px_rgba(168,85,247,0.3)]">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#1E1930] border border-[#302641] text-[#A855F7] mb-3 shadow-[0_0_20px_-5px_rgba(168,85,247,0.4)]">
          <LogIn size={22} />
        </div>
        <h1 className="text-2xl font-bold text-[#F8FAFC]">
          Welcome back to <span className="text-[#A855F7]">Picksy</span>
        </h1>
        <p className="text-sm text-[#A1A1AA] mt-1">
          Log in to manage your listings, enquiries, and profile.
        </p>
      </div>

      {registered && !error && (
        <div className="mb-4 flex items-start gap-2.5 bg-[#22C55E]/10 border border-[#22C55E]/40 text-[#86EFAC] text-sm px-4 py-3 rounded-xl">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#22C55E]" />
          <span>Account created successfully! You can now log in.</span>
        </div>
      )}

      {reset && !error && (
        <div className="mb-4 flex items-start gap-2.5 bg-[#22C55E]/10 border border-[#22C55E]/40 text-[#86EFAC] text-sm px-4 py-3 rounded-xl">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#22C55E]" />
          <span>Password reset successfully! Log in with your new password.</span>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-start gap-2.5 bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#FCA5A5] text-sm px-4 py-3 rounded-xl">
          <AlertCircle size={18} className="shrink-0 mt-0.5 text-[#EF4444]" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-[#D8B4FE] mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
              className="w-full bg-[#100D1B] border border-[#302641] focus:border-[#A855F7] focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#71717A] transition"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#D8B4FE]"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-[#C084FC] hover:text-[#A855F7] transition"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full bg-[#100D1B] border border-[#302641] focus:border-[#A855F7] focus:outline-none rounded-xl pl-10 pr-10 py-2.5 text-sm text-[#F8FAFC] placeholder-[#71717A] transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#F8FAFC] transition"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#A1A1AA] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-[#302641] bg-[#100D1B] accent-[#A855F7]"
          />
          <span>Remember me for 30 days</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex items-center justify-center gap-2 bg-[#A855F7] hover:bg-[#9333EA] disabled:opacity-60 disabled:cursor-not-allowed text-[#F8FAFC] font-semibold py-2.5 px-4 rounded-xl transition shadow-[0_0_20px_-3px_rgba(168,85,247,0.5)] cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Logging in...</span>
            </>
          ) : (
            <>
              <LogIn size={18} />
              <span>Log In</span>
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-[#A1A1AA] mt-6">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-[#C084FC] hover:text-[#A855F7] font-medium transition"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#090711] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md bg-[#171326] border border-[#302641] rounded-2xl p-8 text-center text-[#A1A1AA]">
              Loading login...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
