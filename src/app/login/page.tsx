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
    <div className="w-full max-w-md bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 ">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#1A1A1A] border border-[#292929] text-[#B7F000] mb-3 ">
          <LogIn size={22} />
        </div>
        <h1 className="text-2xl font-bold text-[#FFFFFF]">
          Welcome back to <span className="text-[#B7F000]">Picksy</span>
        </h1>
        <p className="text-sm text-[#A3A3A3] mt-1">
          Log in to manage your listings, enquiries, and profile.
        </p>
      </div>

      {registered && !error && (
        <div className="mb-4 flex items-start gap-2.5 bg-[#B7F000]/10 border border-[#B7F000]/40 text-[#B7F000] text-sm px-4 py-3 rounded-xl">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#B7F000]" />
          <span>Account created successfully! You can now log in.</span>
        </div>
      )}

      {reset && !error && (
        <div className="mb-4 flex items-start gap-2.5 bg-[#B7F000]/10 border border-[#B7F000]/40 text-[#B7F000] text-sm px-4 py-3 rounded-xl">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#B7F000]" />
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
            className="block text-sm font-medium text-[#A3A3A3] mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373]"
            />
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
              className="w-full bg-[#0A0A0A] border border-[#292929] focus:border-[#B7F000] focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#FFFFFF] placeholder-[#737373] transition"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#A3A3A3]"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-[#B7F000] hover:text-[#B7F000] transition"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373]"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full bg-[#0A0A0A] border border-[#292929] focus:border-[#B7F000] focus:outline-none rounded-xl pl-10 pr-10 py-2.5 text-sm text-[#FFFFFF] placeholder-[#737373] transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#FFFFFF] transition"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#A3A3A3] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-[#292929] bg-[#0A0A0A] accent-[#B7F000]"
          />
          <span>Remember me for 30 days</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex items-center justify-center gap-2 bg-[#B7F000] hover:bg-[#A2D900] disabled:opacity-60 disabled:cursor-not-allowed text-[#000000] font-semibold py-2.5 px-4 rounded-xl transition  cursor-pointer"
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

      <p className="text-center text-sm text-[#A3A3A3] mt-6">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-[#B7F000] hover:text-[#B7F000] font-medium transition"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#000000] text-[#FFFFFF]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md bg-[#111111] border border-[#292929] rounded-2xl p-8 text-center text-[#A3A3A3]">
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
