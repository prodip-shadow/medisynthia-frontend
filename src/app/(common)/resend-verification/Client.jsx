"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axiosClient from "../../../api/axiosClient";
import { toast } from "react-hot-toast";
import {
  EnvelopeIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/solid";
import { motion } from "framer-motion";

export default function ResendVerificationClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [sent, setSent] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleResend = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address", { duration: 2000 });
      return;
    }

    setLoading(true);
    try {
      await axiosClient.post("/user/resend-registration-otp", {
        email: email.trim(),
      });

      setSent(true);
      setOtp("");
      toast.success("Verification OTP sent to your email!", { duration: 2500 });
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to resend verification OTP";
      toast.error(message, { duration: 3000 });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      toast.error("Please enter the 6-digit OTP code", { duration: 2000 });
      return;
    }

    setVerifying(true);
    try {
      const res = await axiosClient.post("/user/verify-registration-otp", {
        email: email.trim(),
        otp: cleanOtp,
      });
      setVerified(true);
      toast.success(
        res.data?.message || "Email verified successfully! You can now sign in.",
        { duration: 2500 }
      );
      setTimeout(() => router.push("/login"), 2000);
    } catch (error) {
      const message =
        error.response?.data?.message || "Invalid or expired OTP code";
      toast.error(message, { duration: 3000 });
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOtpAgain = async () => {
    setResending(true);
    try {
      await axiosClient.post("/user/resend-registration-otp", {
        email: email.trim(),
      });
      toast.success("A new 6-digit OTP has been sent to your email");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to resend OTP"
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-var(--navbar-height,80px))] bg-[#f5f7fa] flex items-center justify-center py-8 sm:py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="bg-white border border-[#111827]/[0.08] shadow-sm rounded-2xl p-8 sm:p-10 w-full max-w-md"
      >
        <button
          type="button"
          onClick={() => router.push("/register")}
          className="inline-flex items-center text-sm font-medium text-[#047857] hover:text-[#065f46] mb-6 transition cursor-pointer"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-1.5" />
          Back to Register
        </button>

        <div className="flex flex-col items-center justify-center space-y-5">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-[#047857]/10 text-[#047857]">
            {verified ? (
              <CheckCircleIcon className="w-9 h-9 text-[#047857]" />
            ) : sent ? (
              <ShieldCheckIcon className="w-9 h-9 text-[#047857]" />
            ) : (
              <EnvelopeIcon className="w-9 h-9 text-[#047857]" />
            )}
          </div>

          {!sent ? (
            <>
              <div className="text-center space-y-1.5">
                <h1 className="text-2xl font-semibold text-[#111827]">
                  Resend Verification OTP
                </h1>
                <p className="text-[#4b5565] text-sm">
                  Enter your registered email address and we&apos;ll send a 6-digit verification code.
                </p>
              </div>

              <form onSubmit={handleResend} className="w-full space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#111827] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-[#111827]/15 bg-white text-[#111827] text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]/30 focus:border-[#047857] transition"
                    disabled={loading}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-xl font-medium text-sm text-white transition ${
                    loading
                      ? "bg-[#047857]/60 cursor-not-allowed"
                      : "bg-[#047857] hover:bg-[#065f46] cursor-pointer"
                  }`}
                >
                  {loading ? "Sending OTP..." : "Send Verification OTP"}
                </button>
              </form>

              <p className="text-[#6b7280] text-xs text-center">
                Check your spam folder if you don&apos;t see the email within a few minutes.
              </p>
            </>
          ) : !verified ? (
            <>
              <div className="text-center space-y-1.5">
                <h1 className="text-2xl font-semibold text-[#111827]">
                  Verify Your Email
                </h1>
                <p className="text-[#4b5565] text-sm">
                  Enter the 6-digit OTP sent to{" "}
                  <strong className="text-[#111827]">{email}</strong>
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="w-full space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#111827] mb-1.5">
                    6-Digit OTP Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    className="w-full px-4 py-3 rounded-xl border border-[#111827]/15 bg-white text-[#111827] text-center font-mono text-lg tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-[#047857]/30 focus:border-[#047857] transition"
                    disabled={verifying}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={verifying || otp.trim().length !== 6}
                  className={`w-full py-3 rounded-xl font-medium text-sm text-white transition ${
                    verifying || otp.trim().length !== 6
                      ? "bg-[#047857]/60 cursor-not-allowed"
                      : "bg-[#047857] hover:bg-[#065f46] cursor-pointer"
                  }`}
                >
                  {verifying ? "Verifying..." : "Verify Email"}
                </button>
              </form>

              <div className="flex items-center justify-between w-full text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setOtp("");
                  }}
                  className="text-[#4b5565] hover:text-[#111827] transition cursor-pointer"
                >
                  Change email
                </button>
                <button
                  type="button"
                  onClick={handleResendOtpAgain}
                  disabled={resending}
                  className="text-[#047857] hover:text-[#065f46] font-medium transition disabled:opacity-50 cursor-pointer"
                >
                  {resending ? "Resending..." : "Resend OTP"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-center space-y-1.5">
                <h1 className="text-2xl font-semibold text-[#111827]">
                  Email Verified
                </h1>
                <p className="text-[#4b5565] text-sm">
                  Your account is verified. Redirecting you to sign in...
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="w-full py-3 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-sm font-medium transition cursor-pointer"
              >
                Go to Login
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
