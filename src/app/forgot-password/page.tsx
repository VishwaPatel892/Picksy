"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  KeyRound,
  Mail,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowLeft,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Unable to process request.");
        return;
      }

      setSuccess(
        data.message ||
          "If an account with that email exists, we have sent a password reset link."
      );
      setEmail("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#090711] text-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#171326] border border-[#302641] rounded-2xl p-6 sm:p-8 shadow-[0_0_40px_-15px_rgba(168,85,247,0.3)]">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#1E1930] border border-[#302641] text-[#A855F7] mb-3 shadow-[0_0_20px_-5px_rgba(168,85,247,0.4)]">
              <KeyRound size={22} />
            </div>
            <h1 className="text-2xl font-bold text-[#F8FAFC]">
              Forgot Password?
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Enter your email and we&apos;ll send you a 15-minute reset link.
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#FCA5A5] text-sm px-4 py-3 rounded-xl">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-[#EF4444]" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-start gap-2.5 bg-[#22C55E]/10 border border-[#22C55E]/40 text-[#86EFAC] text-sm px-4 py-3 rounded-xl">
              <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#22C55E]" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium text-[#D8B4FE] mb-1.5"
              >
                Registered Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
                />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full bg-[#100D1B] border border-[#302641] focus:border-[#A855F7] focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#71717A] transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#A855F7] hover:bg-[#9333EA] disabled:opacity-60 disabled:cursor-not-allowed text-[#F8FAFC] font-semibold py-2.5 px-4 rounded-xl transition shadow-[0_0_20px_-3px_rgba(168,85,247,0.5)] cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Sending Link...</span>
                </>
              ) : (
                <span>Send Reset Link</span>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm text-[#C084FC] hover:text-[#A855F7] transition"
            >
              <ArrowLeft size={15} />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
