"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Invalid or missing reset token. Please request a new link.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Unable to reset password.");
        return;
      }

      setSuccess("Password reset successfully! Redirecting to login...");
      setTimeout(() => {
        router.push("/login?reset=true");
      }, 1000);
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
          <ShieldCheck size={22} />
        </div>
        <h1 className="text-2xl font-bold text-[#FFFFFF]">Reset Password</h1>
        <p className="text-sm text-[#A3A3A3] mt-1">
          Choose a strong new password for your Picksy account.
        </p>
      </div>

      {!token && (
        <div className="mb-4 flex items-start gap-2.5 bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#FCA5A5] text-sm px-4 py-3 rounded-xl">
          <AlertCircle size={18} className="shrink-0 mt-0.5 text-[#EF4444]" />
          <span>
            Missing reset token. Please{" "}
            <Link href="/forgot-password" className="underline text-[#FFFFFF]">
              request a new reset link
            </Link>
            .
          </span>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-start gap-2.5 bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#FCA5A5] text-sm px-4 py-3 rounded-xl">
          <AlertCircle size={18} className="shrink-0 mt-0.5 text-[#EF4444]" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-4 flex items-start gap-2.5 bg-[#B7F000]/10 border border-[#B7F000]/40 text-[#B7F000] text-sm px-4 py-3 rounded-xl">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#B7F000]" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reset-password"
            className="block text-sm font-medium text-[#A3A3A3] mb-1.5"
          >
            New Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373]"
            />
            <input
              id="reset-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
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

        <div>
          <label
            htmlFor="reset-confirm-password"
            className="block text-sm font-medium text-[#A3A3A3] mb-1.5"
          >
            Confirm New Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373]"
            />
            <input
              id="reset-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              className="w-full bg-[#0A0A0A] border border-[#292929] focus:border-[#B7F000] focus:outline-none rounded-xl pl-10 pr-10 py-2.5 text-sm text-[#FFFFFF] placeholder-[#737373] transition"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#FFFFFF] transition"
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
            >
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !token}
          className="w-full mt-2 flex items-center justify-center gap-2 bg-[#B7F000] hover:bg-[#A2D900] disabled:opacity-60 disabled:cursor-not-allowed text-[#000000] font-semibold py-2.5 px-4 rounded-xl transition  cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Updating Password...</span>
            </>
          ) : (
            <span>Update Password</span>
          )}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#000000] text-[#FFFFFF]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md bg-[#111111] border border-[#292929] rounded-2xl p-8 text-center text-[#A3A3A3]">
              Loading...
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
