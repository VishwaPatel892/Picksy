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
    <div className="min-h-screen flex flex-col bg-[#000000] text-[#FFFFFF]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 ">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#1A1A1A] border border-[#292929] text-[#B7F000] mb-3 ">
              <KeyRound size={22} />
            </div>
            <h1 className="text-2xl font-bold text-[#FFFFFF]">
              Forgot Password?
            </h1>
            <p className="text-sm text-[#A3A3A3] mt-1">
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
            <div className="mb-4 flex items-start gap-2.5 bg-[#B7F000]/10 border border-[#B7F000]/40 text-[#B7F000] text-sm px-4 py-3 rounded-xl">
              <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#B7F000]" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium text-[#A3A3A3] mb-1.5"
              >
                Registered Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373]"
                />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full bg-[#0A0A0A] border border-[#292929] focus:border-[#B7F000] focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#FFFFFF] placeholder-[#737373] transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#B7F000] hover:bg-[#A2D900] disabled:opacity-60 disabled:cursor-not-allowed text-[#000000] font-semibold py-2.5 px-4 rounded-xl transition  cursor-pointer"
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
              className="inline-flex items-center gap-1.5 text-sm text-[#B7F000] hover:text-[#B7F000] transition"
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
