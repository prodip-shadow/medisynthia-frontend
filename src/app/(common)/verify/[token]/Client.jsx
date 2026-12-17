"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axiosClient from "../../../../api/axiosClient";
import { toast } from "react-hot-toast";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/solid";
import { motion } from "framer-motion";

export default function EmailVerifyClient() {
  const params = useParams();
  const router = useRouter();
  const tokenFromParams = params?.token;
  const token = tokenFromParams ? decodeURIComponent(tokenFromParams) : "";

  const [loading, setLoading] = useState(Boolean(token));
  const [success, setSuccess] = useState(token ? null : false);

  useEffect(() => {
    if (!token || token.trim() === "") {
      return;
    }

    let isActive = true;
    const verifyEmail = async () => {
      try {
        await axiosClient.post(
          "/user/verify",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!isActive) return;
        setSuccess(true);
        toast.success("✨ Email verified successfully!", { duration: 2000 });
        setTimeout(() => router.push("/login"), 2500);
      } catch (err) {
        if (!isActive) return;
        setSuccess(false);
        toast.error("Verification failed. Please try again.", { duration: 3000 });
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    verifyEmail();

    return () => {
      isActive = false;
    };
  }, [token, router]);

  return (
    <div className="min-h-[calc(100vh-var(--navbar-height,80px))] flex items-center justify-center bg-[#f5f7fa] px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="bg-white border border-[#111827]/[0.08] shadow-sm rounded-2xl p-8 sm:p-10 w-full max-w-md text-center"
      >
        <div className="flex flex-col items-center justify-center space-y-5">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-[#047857]/10">
            {loading && (
              <div className="w-8 h-8 border-4 border-[#047857] border-t-transparent rounded-full animate-spin"></div>
            )}
            {!loading && success && (
              <CheckCircleIcon className="w-10 h-10 text-[#047857]" />
            )}
            {!loading && success === false && (
              <XCircleIcon className="w-10 h-10 text-red-500" />
            )}
          </div>

          {loading && (
            <>
              <h2 className="text-xl font-semibold text-[#111827]">
                Verifying your email
              </h2>
              <p className="text-[#4b5565] text-sm">
                Please wait a moment while we confirm your account.
              </p>
            </>
          )}

          {!loading && success && (
            <>
              <h2 className="text-2xl font-semibold text-[#111827]">
                Email Verified
              </h2>
              <p className="text-[#4b5565] text-sm">
                You&apos;ll be redirected to login shortly.
              </p>
              <button
                onClick={() => router.push("/login")}
                className="mt-2 w-full py-3 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-sm font-medium transition cursor-pointer"
              >
                Go to Login
              </button>
            </>
          )}

          {!loading && success === false && (
            <>
              <h2 className="text-2xl font-semibold text-[#111827]">
                Verification Failed
              </h2>
              <p className="text-[#4b5565] text-sm">
                This link may have expired or already been used.
              </p>
              <button
                onClick={() => router.push("/resend-verification")}
                className="mt-2 w-full py-3 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-sm font-medium transition cursor-pointer"
              >
                Resend Verification OTP
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
