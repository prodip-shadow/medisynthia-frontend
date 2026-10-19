"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axiosClient from "@/api/axiosClient";
import { setupTokenRefresh, clearTokenRefresh } from "@/utils/tokenManager";
import { useAuth } from "@/context/AuthContext";
import { auth, googleProvider } from "@/firebase";
import { signInWithPopup } from "firebase/auth";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import { toast } from "react-hot-toast";

const OTP_MODAL_OPEN_KEY = "registrationOtpModalOpen";
const OTP_EMAIL_KEY = "registrationOtpEmail";
const OTP_LOCK_UNTIL_KEY = "registrationOtpLockUntil";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const validationSchema = Yup.object().shape({
  fullName: Yup.string()
    .required("Full Name is required")
    .min(3, "Full Name must be at least 3 characters"),
  email: Yup.string().required("Email is required").email("Email is invalid"),
  phone: Yup.string()
    .required("Phone number is required")
    .matches(
      /^01\d{9}$/,
      "Phone number must be exactly 11 digits and start with '01'",
    ),
  password: Yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters"),
  confirmPassword: Yup.string()
    .required("Confirm Password is required")
    .oneOf([Yup.ref("password"), null], "Passwords must match"),
});

export default function RegisterClient() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpBorderStates, setOtpBorderStates] = useState([
    "idle",
    "idle",
    "idle",
    "idle",
    "idle",
    "idle",
  ]);
  const [isOtpResultAnimating, setIsOtpResultAnimating] = useState(false);
  const [hasAttemptedCurrentOtp, setHasAttemptedCurrentOtp] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [otpSubmitting, setOtpSubmitting] = useState(false);
  const [otpResending, setOtpResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [googleLoading, setGoogleLoading] = useState(false);
  const otpInputRefs = useRef([]);

  const router = useRouter();
  const { login } = useAuth();

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;
      const idToken = await googleUser.getIdToken();

      const res = await axiosClient.post("/user/google-auth", {
        idToken,
        name:
          googleUser.displayName || googleUser.email?.split("@")[0] || "User",
        email: googleUser.email,
        photoURL: googleUser.photoURL || null,
      });

      if (!res.data.success) {
        toast.error(res.data.message || "Google registration failed!");
        setGoogleLoading(false);
        return;
      }

      const {
        accessToken,
        refreshToken,
        message,
        user: backendUser,
      } = res.data;

      if (!accessToken || !refreshToken) {
        toast.error("Invalid token response from server");
        setGoogleLoading(false);
        return;
      }

      login({
        accessToken,
        refreshToken,
        email: googleUser.email,
        username: backendUser?.username || googleUser.displayName,
        photoURL: backendUser?.photoURL || googleUser.photoURL,
        _id: backendUser?.id || backendUser?._id,
      });

      setupTokenRefresh(() => {
        axiosClient
          .post("/user/refresh-token", {
            refreshToken:
              typeof window !== "undefined"
                ? localStorage.getItem("refreshToken")
                : null,
          })
          .catch(() => {
            clearTokenRefresh();
            router.push("/login");
          });
      });

      toast.success(message || "Registration with Google successful!");
      setTimeout(() => router.replace("/"), 1200);
    } catch (err) {
      console.error("Google registration error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        toast.error("Google sign-in popup was closed");
      } else if (err.code === "auth/cancelled-popup-request") {
        // cancelled
      } else {
        const errorMsg =
          err.response?.data?.message ||
          err.message ||
          "Google sign-up failed!";
        toast.error(errorMsg);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedEmail = localStorage.getItem(OTP_EMAIL_KEY) || "";
    const savedModalOpen = localStorage.getItem(OTP_MODAL_OPEN_KEY) === "true";
    const savedLockUntil = Number(
      localStorage.getItem(OTP_LOCK_UNTIL_KEY) || 0,
    );

    if (savedEmail) {
      setRegisteredEmail(savedEmail);
    }

    if (savedLockUntil > 0) {
      setResendAvailableAt(savedLockUntil);
      const remaining = Math.max(
        0,
        Math.ceil((savedLockUntil - Date.now()) / 1000),
      );
      setResendCooldown(remaining);
    }

    if (savedModalOpen || (savedEmail && savedLockUntil > Date.now())) {
      setIsOtpModalOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!isOtpModalOpen || !resendAvailableAt) return;

    const intervalId = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((resendAvailableAt - Date.now()) / 1000),
      );
      setResendCooldown(remaining);

      if (remaining === 0) {
        clearInterval(intervalId);
      }
    }, 1000);

    const initialRemaining = Math.max(
      0,
      Math.ceil((resendAvailableAt - Date.now()) / 1000),
    );
    setResendCooldown(initialRemaining);

    return () => clearInterval(intervalId);
  }, [isOtpModalOpen, resendAvailableAt]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        OTP_MODAL_OPEN_KEY,
        isOtpModalOpen ? "true" : "false",
      );
    }
  }, [isOtpModalOpen]);

  useEffect(() => {
    if (typeof window !== "undefined" && registeredEmail) {
      localStorage.setItem(OTP_EMAIL_KEY, registeredEmail);
    }
  }, [registeredEmail]);

  useEffect(() => {
    if (typeof window !== "undefined" && resendAvailableAt > 0) {
      localStorage.setItem(OTP_LOCK_UNTIL_KEY, String(resendAvailableAt));
    }
  }, [resendAvailableAt]);

  const onSubmit = async (data) => {
    const lockUntil = Number(
      typeof window !== "undefined"
        ? localStorage.getItem(OTP_LOCK_UNTIL_KEY) || 0
        : 0,
    );
    if (lockUntil > Date.now()) {
      const remaining = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));
      setResendAvailableAt(lockUntil);
      setResendCooldown(remaining);
      setIsOtpModalOpen(true);
      toast.error(`Please wait ${remaining}s before requesting another code.`);
      return;
    }

    setLoading(true);
    try {
      const response = await axiosClient.post("/user/register", {
        username: data.fullName.trim(),
        email: data.email.trim(),
        password: data.password,
        phone: data.phone.trim(),
      });

      toast.success(response?.data?.message || "Registration successful!");

      const emailFromResponse =
        response?.data?.data?.email || data.email.trim();
      setRegisteredEmail(emailFromResponse);
      setOtpDigits(["", "", "", "", "", ""]);
      setOtpBorderStates(["idle", "idle", "idle", "idle", "idle", "idle"]);
      setHasAttemptedCurrentOtp(false);
      const nextAvailableAt = Date.now() + 60 * 1000;
      setResendAvailableAt(nextAvailableAt);
      setResendCooldown(60);
      setIsOtpModalOpen(true);
    } catch (error) {
      let message = "Registration failed!";

      if (error.response) {
        message = error.response.data?.message || message;
      } else if (error.request) {
        message =
          "No response from server. Please check your connection or try again later.";
      } else {
        message = error.message;
      }

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const animateOtpBorders = useCallback(async (state) => {
    setIsOtpResultAnimating(true);
    setOtpBorderStates(["idle", "idle", "idle", "idle", "idle", "idle"]);

    for (let i = 0; i < 6; i += 1) {
      await sleep(90);
      setOtpBorderStates((prev) => {
        const next = [...prev];
        next[i] = state;
        return next;
      });
    }

    await sleep(220);
    setIsOtpResultAnimating(false);

    if (state === "error") {
      await sleep(250);
      setOtpBorderStates(["idle", "idle", "idle", "idle", "idle", "idle"]);
    }
  }, []);

  const handleVerifyRegistrationOtp = useCallback(
    async (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const otpCode = otpDigits.join("");

      if (!otpCode || otpCode.length !== 6) {
        toast.error("Please enter the 6-digit OTP");
        return;
      }

      if (!registeredEmail) {
        toast.error("Registered email not found. Please register again.");
        return;
      }

      setHasAttemptedCurrentOtp(true);
      setOtpSubmitting(true);
      try {
        const response = await axiosClient.post(
          "/user/verify-registration-otp",
          {
            email: registeredEmail,
            otp: otpCode,
          },
        );

        await animateOtpBorders("success");

        toast.success(response?.data?.message || "Email verified successfully");
        if (typeof window !== "undefined") {
          localStorage.removeItem(OTP_MODAL_OPEN_KEY);
          localStorage.removeItem(OTP_EMAIL_KEY);
          localStorage.removeItem(OTP_LOCK_UNTIL_KEY);
        }
        setResendAvailableAt(0);
        setResendCooldown(0);
        setIsOtpModalOpen(false);
        setTimeout(() => router.push("/login"), 1200);
      } catch (error) {
        await animateOtpBorders("error");
        const message =
          error.response?.data?.message || "OTP verification failed";
        toast.error(message);
      } finally {
        setOtpSubmitting(false);
      }
    },
    [otpDigits, registeredEmail, router, animateOtpBorders],
  );

  useEffect(() => {
    const otpCode = otpDigits.join("");
    if (!isOtpModalOpen) return;
    if (otpCode.length !== 6) return;
    if (hasAttemptedCurrentOtp) return;
    if (otpSubmitting || isOtpResultAnimating) return;

    handleVerifyRegistrationOtp();
  }, [
    otpDigits,
    isOtpModalOpen,
    hasAttemptedCurrentOtp,
    otpSubmitting,
    isOtpResultAnimating,
    handleVerifyRegistrationOtp,
  ]);

  const handleResendRegistrationOtp = async () => {
    if (resendCooldown > 0) return;

    if (!registeredEmail) {
      toast.error("Registered email not found. Please register again.");
      return;
    }

    setOtpResending(true);
    setHasAttemptedCurrentOtp(false);
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpBorderStates(["idle", "idle", "idle", "idle", "idle", "idle"]);
    const nextAvailableAt = Date.now() + 60 * 1000;
    setResendAvailableAt(nextAvailableAt);
    setResendCooldown(60);
    try {
      const response = await axiosClient.post("/user/resend-registration-otp", {
        email: registeredEmail,
      });
      toast.success(response?.data?.message || "OTP resent successfully");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to resend OTP";
      toast.error(message);
    } finally {
      setOtpResending(false);
    }
  };

  const formatCountdown = (seconds) => {
    const minutes = Math.floor(seconds / 60)
      .toString()
      .padStart(1, "0");
    const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
  };

  const handleOtpChange = (index, value) => {
    const cleanValue = value.replace(/\D/g, "").slice(-1);
    const nextDigits = [...otpDigits];
    nextDigits[index] = cleanValue;
    setOtpDigits(nextDigits);
    setHasAttemptedCurrentOtp(false);
    setOtpBorderStates(["idle", "idle", "idle", "idle", "idle", "idle"]);

    if (cleanValue && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (index, event) => {
    event.preventDefault();

    const pastedText = event.clipboardData.getData("text");
    const pastedDigits = pastedText.replace(/\D/g, "").slice(0, 6);

    if (!pastedDigits) return;

    const nextDigits = [...otpDigits];
    for (let i = 0; i < pastedDigits.length && index + i < 6; i += 1) {
      nextDigits[index + i] = pastedDigits[i];
    }

    setOtpDigits(nextDigits);
    setHasAttemptedCurrentOtp(false);
    setOtpBorderStates(["idle", "idle", "idle", "idle", "idle", "idle"]);

    const focusIndex = Math.min(index + pastedDigits.length, 5);
    otpInputRefs.current[focusIndex]?.focus();
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      if (otpDigits[index]) {
        const nextDigits = [...otpDigits];
        nextDigits[index] = "";
        setOtpDigits(nextDigits);
        return;
      }

      if (index > 0) {
        otpInputRefs.current[index - 1]?.focus();
      }
    }
  };

  const getOtpBoxClass = (state) => {
    if (state === "success") {
      return "border-green-500 ring-2 ring-green-300";
    }

    if (state === "error") {
      return "border-red-500 ring-2 ring-red-300";
    }

    return "border-emerald-200 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-300";
  };

  return (
    <div className="flex items-center justify-center py-20 bg-gradient-to-r from-emerald-400 via-emerald-600 to-emerald-400 animate-gradient-x">
      <div className="bg-white bg-opacity-20 backdrop-blur-lg rounded-3xl shadow-2xl w-full max-w-5xl flex flex-col md:flex-row overflow-hidden">
        <div className="md:flex-1 hidden md:flex flex-col items-center justify-center p-10 bg-emerald-700">
          <h1 className="text-4xl font-bold text-white mb-4 text-center">
            Join MediSynthia
          </h1>
          <p className="text-white mb-6 text-center">
            Sign up to enjoy seamless access to genuine medicines, wellness
            products, and exclusive offers.
          </p>
          <img
            src="/assets/l.png"
            alt="Medicines Illustration"
            className="rounded-xl shadow-lg"
          />
        </div>

        <div className="md:flex-1 p-10 flex items-center justify-center">
          <div className="w-full max-w-md">
            <h2 className="text-3xl font-bold text-gray-800 mb-4 text-center">
              Register
            </h2>

            <div className="mb-6 p-3 rounded-xl bg-emerald-50/90 border border-emerald-200 text-center shadow-xs">
              <p className="text-xs text-gray-700">
                Are you a Licensed Pharmacy or Store Owner?
              </p>
              <Link
                href="/retailer-register"
                className="text-xs font-bold text-emerald-800 hover:underline mt-0.5 inline-block"
              >
                Register as Pharmacy Partner & Retailer →
              </Link>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="relative">
                <input
                  type="text"
                  {...register("fullName")}
                  placeholder="Full Name"
                  className={`w-full px-4 py-3 rounded-xl border ${
                    errors.fullName ? "border-red-500" : "border-gray-300"
                  } bg-white bg-opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition`}
                  autoComplete="name"
                  aria-invalid={errors.fullName ? "true" : "false"}
                  aria-describedby="fullName-error"
                />
                {errors.fullName && (
                  <p id="fullName-error" className="text-red-600 text-sm mt-1">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="relative">
                <input
                  type="email"
                  {...register("email")}
                  placeholder="Email Address"
                  className={`w-full px-4 py-3 rounded-xl border ${
                    errors.email ? "border-red-500" : "border-gray-300"
                  } bg-white bg-opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition`}
                  autoComplete="email"
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby="email-error"
                />
                {errors.email && (
                  <p id="email-error" className="text-red-600 text-sm mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="relative">
                <input
                  type="tel"
                  {...register("phone")}
                  placeholder="Phone Number"
                  maxLength={11}
                  onInput={(e) => {
                    e.target.value = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 11);
                  }}
                  className={`w-full px-4 py-3 rounded-xl border ${
                    errors.phone ? "border-red-500" : "border-gray-300"
                  } bg-white bg-opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition`}
                  autoComplete="tel"
                  aria-invalid={errors.phone ? "true" : "false"}
                  aria-describedby="phone-error"
                />
                {errors.phone && (
                  <p id="phone-error" className="text-red-600 text-sm mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="Password"
                  className={`w-full px-4 py-3 rounded-xl border ${
                    errors.password ? "border-red-500" : "border-gray-300"
                  } bg-white bg-opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition`}
                  autoComplete="new-password"
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby="password-error"
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-4 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
                {errors.password && (
                  <p id="password-error" className="text-red-600 text-sm mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  {...register("confirmPassword")}
                  placeholder="Confirm Password"
                  className={`w-full px-4 py-3 rounded-xl border ${
                    errors.confirmPassword
                      ? "border-red-500"
                      : "border-gray-300"
                  } bg-white bg-opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition`}
                  autoComplete="new-password"
                  aria-invalid={errors.confirmPassword ? "true" : "false"}
                  aria-describedby="confirmPassword-error"
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-4 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                  onClick={() => setShowConfirm(!showConfirm)}
                  tabIndex={-1}
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirm ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
                {errors.confirmPassword && (
                  <p
                    id="confirmPassword-error"
                    className="text-red-600 text-sm mt-1"
                  >
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || googleLoading}
                className={`w-full text-white font-semibold py-3 rounded-xl shadow-lg transform transition ${
                  loading
                    ? "bg-emerald-400 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700 hover:scale-105"
                }`}
              >
                {loading ? "Registering..." : "Register"}
              </button>
            </form>

            <div className="my-6 flex items-center">
              <hr className="flex-1 border-gray-300" />
              <span className="mx-2 text-gray-400 text-sm">or</span>
              <hr className="flex-1 border-gray-300" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={googleLoading || loading}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 hover:shadow-md transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {googleLoading ? (
                <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>
                {googleLoading
                  ? "Connecting with Google..."
                  : "Sign up with Google"}
              </span>
            </button>

            <p className="text-center text-gray-700 mt-6">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-emerald-600 font-semibold hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes gradient-x {
          0%,100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 10s ease infinite;
        }
      `}</style>

      {isOtpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/45 backdrop-blur-sm px-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-emerald-100 p-7">
            <h3 className="text-2xl font-bold text-emerald-800 text-center">
              Verify OTP
            </h3>
            <p className="text-sm text-gray-600 text-center mt-2">
              Enter 6 digit otp to verify
            </p>

            <form
              onSubmit={handleVerifyRegistrationOtp}
              className="mt-6 space-y-4"
            >
              <div className="flex items-center justify-center gap-2">
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpInputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={(e) => handleOtpPaste(index, e)}
                    disabled={otpSubmitting || isOtpResultAnimating}
                    className={`w-11 h-12 text-center rounded-xl border bg-white outline-none font-semibold text-lg transition-all duration-200 ${getOtpBoxClass(
                      otpBorderStates[index],
                    )}`}
                  />
                ))}
              </div>

              <p className="text-sm text-gray-700 text-center font-medium">
                Time left: {formatCountdown(resendCooldown)}
              </p>
              {otpSubmitting && (
                <p className="text-sm text-emerald-700 text-center font-medium">
                  Verifying code...
                </p>
              )}
            </form>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-600 font-medium">
                  Don't received OTP?
                </p>
                <button
                  type="button"
                  onClick={handleResendRegistrationOtp}
                  disabled={otpResending || resendCooldown > 0}
                  className={`text-sm font-semibold transition ${
                    resendCooldown > 0 || otpResending
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-emerald-600 hover:text-emerald-700"
                  }`}
                >
                  {otpResending ? "Resending..." : "Resend"}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsOtpModalOpen(false)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
