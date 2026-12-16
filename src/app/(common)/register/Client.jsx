"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, ArrowRight, ShieldCheck, Truck, Clock, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import axiosClient from "@/api/axiosClient";
import { setupTokenRefresh, clearTokenRefresh } from "@/utils/tokenManager";
import { useAuth } from "@/context/AuthContext";
import { getGoogleAuthCode } from "@/utils/googleOAuth";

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
      "Phone number must be exactly 11 digits and start with '01'"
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
      const code = await getGoogleAuthCode();
      const res = await axiosClient.post("/user/google-auth", { code });

      if (!res.data.success) {
        toast.error(res.data.message || "Google registration failed");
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
        email: backendUser?.email,
        username: backendUser?.username,
        photoURL: backendUser?.photoURL,
        _id: backendUser?.id || backendUser?._id,
        role: backendUser?.role,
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

      toast.success(message || "Registration with Google successful");
      const needsDeliverySetup =
        !backendUser?.isProfileComplete || !backendUser?.deliveryAddress?.street;
      setTimeout(
        () => router.replace(needsDeliverySetup ? "/setup-delivery" : "/"),
        1000
      );
    } catch (err) {
      console.error("Google registration error:", err);
      if (err.code === "popup_closed" || err.code === "access_denied") {
        toast.error("Google sign-in popup was closed");
      } else {
        const errorMsg =
          err.response?.data?.message ||
          err.message ||
          "Google sign-up failed";
        toast.error(errorMsg);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    mode: "onChange",
  });

  const watchedPassword = watch("password", "");
  const watchedConfirmPassword = watch("confirmPassword", "");
  const hasConfirmTyped = Boolean(watchedConfirmPassword && watchedConfirmPassword.length > 0);
  const passwordsMatchLive =
    hasConfirmTyped &&
    Boolean(watchedPassword) &&
    watchedPassword === watchedConfirmPassword;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedEmail = localStorage.getItem(OTP_EMAIL_KEY) || "";
    const savedModalOpen = localStorage.getItem(OTP_MODAL_OPEN_KEY) === "true";
    const savedLockUntil = Number(
      localStorage.getItem(OTP_LOCK_UNTIL_KEY) || 0
    );

    if (savedEmail) {
      setRegisteredEmail(savedEmail);
    }

    if (savedLockUntil > 0) {
      setResendAvailableAt(savedLockUntil);
      const remaining = Math.max(
        0,
        Math.ceil((savedLockUntil - Date.now()) / 1000)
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
        Math.ceil((resendAvailableAt - Date.now()) / 1000)
      );
      setResendCooldown(remaining);

      if (remaining === 0) {
        clearInterval(intervalId);
      }
    }, 1000);

    const initialRemaining = Math.max(
      0,
      Math.ceil((resendAvailableAt - Date.now()) / 1000)
    );
    setResendCooldown(initialRemaining);

    return () => clearInterval(intervalId);
  }, [isOtpModalOpen, resendAvailableAt]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        OTP_MODAL_OPEN_KEY,
        isOtpModalOpen ? "true" : "false"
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
        : 0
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

      toast.success(response?.data?.message || "Registration successful");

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
      let message = "Registration failed";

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
          }
        );

        await animateOtpBorders("success");

        const {
          accessToken,
          refreshToken,
          user: verifiedUser,
        } = response?.data || {};

        if (accessToken && refreshToken) {
          login({
            accessToken,
            refreshToken,
            email: verifiedUser?.email || registeredEmail,
            username: verifiedUser?.username,
            photoURL: verifiedUser?.photoURL,
            _id: verifiedUser?.id || verifiedUser?._id,
            role: verifiedUser?.role || "user",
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
        }

        toast.success(response?.data?.message || "Email verified successfully");
        if (typeof window !== "undefined") {
          localStorage.removeItem(OTP_MODAL_OPEN_KEY);
          localStorage.removeItem(OTP_EMAIL_KEY);
          localStorage.removeItem(OTP_LOCK_UNTIL_KEY);
        }
        setResendAvailableAt(0);
        setResendCooldown(0);
        setIsOtpModalOpen(false);
        setTimeout(
          () => router.replace(accessToken ? "/setup-delivery" : "/login"),
          900
        );
      } catch (error) {
        await animateOtpBorders("error");
        const message =
          error.response?.data?.message || "OTP verification failed";
        toast.error(message);
      } finally {
        setOtpSubmitting(false);
      }
    },
    [otpDigits, registeredEmail, router, animateOtpBorders, login]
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
      return "border-[#16a34a] ring-2 ring-[#16a34a]/25";
    }
    if (state === "error") {
      return "border-[#dc2626] ring-2 ring-[#dc2626]/25";
    }
    return "border-[#111827]/[0.16] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20";
  };

  return (
    <div className="min-h-[calc(100vh-var(--navbar-height,80px))] bg-[#f5f7fa] flex items-center justify-center py-8 sm:py-12 px-3 sm:px-6 lg:px-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Editorial Showcase (Vertically Centered Illustration) */}
        <div className="hidden lg:flex lg:col-span-6 flex-col items-center justify-center text-center p-6 space-y-6">
          <div className="space-y-2 max-w-md">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white border border-[#111827]/[0.08] text-[#047857] text-[12px] font-medium">
              MediSynthia Bangladesh
            </span>
            <h1 className="text-[32px] leading-[1.15] tracking-[-0.02em] font-medium text-[#111827]">
              Healthcare essentials, verified and delivered
            </h1>
            <p className="text-[14px] leading-6 text-[#4b5565]">
              Create an account to order genuine medicines, upload prescriptions, and track doorstep deliveries.
            </p>
          </div>

          <div className="w-full max-w-sm bg-white border border-[#111827]/[0.08] rounded-[16px] p-6 flex items-center justify-center shadow-[0_1px_3px_rgba(17,24,39,0.04)]">
            <Image
              src="/assets/l.png"
              alt="MediSynthia pharmacy illustration"
              width={340}
              height={208}
              quality={90}
              className="w-full max-h-52 object-contain block"
            />
          </div>

          <div className="flex items-center justify-center gap-5 text-[12px] text-[#4b5565]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
              Licensed pharmacy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
              Fast delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
              24/7 support
            </span>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto bg-white border border-[#111827]/[0.08] rounded-[16px] shadow-[0_1px_3px_rgba(17,24,39,0.05)] p-6 sm:p-8">
          <div className="mb-5">
            <h2 className="text-[24px] leading-8 tracking-[-0.015em] font-medium text-[#111827]">
              Create account
            </h2>
            <p className="text-[13px] text-[#4b5565] mt-1">
              Fill in your details below to get started
            </p>
          </div>

          <div className="mb-5 p-3.5 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] text-[#4b5565]">
                Licensed pharmacy or store owner?
              </p>
              <Link
                href="/retailer-register"
                className="text-[13px] font-medium text-[#047857] hover:underline inline-flex items-center gap-1 mt-0.5"
              >
                Register as pharmacy partner
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-[#111827] mb-1">
                Full name
              </label>
              <input
                type="text"
                {...register("fullName")}
                placeholder="Enter your full name"
                className={`w-full h-10 px-3.5 rounded-[8px] border text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors duration-150 ${
                  errors.fullName
                    ? "border-[#dc2626]"
                    : "border-[#111827]/[0.14] focus:border-[#047857]"
                }`}
                autoComplete="name"
                aria-invalid={errors.fullName ? "true" : "false"}
                aria-describedby="fullName-error"
              />
              {errors.fullName && (
                <p id="fullName-error" className="text-[#dc2626] text-[12px] mt-1">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  {...register("email")}
                  placeholder="user@example.com"
                  className={`w-full h-10 px-3.5 rounded-[8px] border text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors duration-150 ${
                    errors.email
                      ? "border-[#dc2626]"
                      : "border-[#111827]/[0.14] focus:border-[#047857]"
                  }`}
                  autoComplete="email"
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby="email-error"
                />
                {errors.email && (
                  <p id="email-error" className="text-[#dc2626] text-[12px] mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1">
                  Phone number
                </label>
                <input
                  type="tel"
                  {...register("phone")}
                  placeholder="01XXXXXXXXX"
                  maxLength={11}
                  onInput={(e) => {
                    e.target.value = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 11);
                  }}
                  className={`w-full h-10 px-3.5 rounded-[8px] border font-mono text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors duration-150 ${
                    errors.phone
                      ? "border-[#dc2626]"
                      : "border-[#111827]/[0.14] focus:border-[#047857]"
                  }`}
                  autoComplete="tel"
                  aria-invalid={errors.phone ? "true" : "false"}
                  aria-describedby="phone-error"
                />
                {errors.phone && (
                  <p id="phone-error" className="text-[#dc2626] text-[12px] mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#111827] mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="Minimum 8 characters"
                  className={`w-full h-10 pl-3.5 pr-10 rounded-[8px] border text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors duration-150 ${
                    errors.password
                      ? "border-[#dc2626]"
                      : "border-[#111827]/[0.14] focus:border-[#047857]"
                  }`}
                  autoComplete="new-password"
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby="password-error"
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6b7487] hover:text-[#111827] transition-colors cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="text-[#dc2626] text-[12px] mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#111827] mb-1">
                Confirm password
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  {...register("confirmPassword")}
                  placeholder="Re-type password"
                  className={`w-full h-10 pl-3.5 pr-10 rounded-[8px] border text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 transition-colors duration-150 ${
                    hasConfirmTyped && !passwordsMatchLive
                      ? "border-[#dc2626] focus:border-[#dc2626] focus:ring-[#dc2626]/20"
                      : passwordsMatchLive
                      ? "border-[#16a34a] focus:border-[#16a34a] focus:ring-[#16a34a]/20"
                      : errors.confirmPassword
                      ? "border-[#dc2626] focus:ring-[#dc2626]/20"
                      : "border-[#111827]/[0.14] focus:border-[#047857] focus:ring-[#047857]/20"
                  }`}
                  autoComplete="new-password"
                  aria-invalid={
                    (hasConfirmTyped && !passwordsMatchLive) || errors.confirmPassword
                      ? "true"
                      : "false"
                  }
                  aria-describedby="confirmPassword-error"
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6b7487] hover:text-[#111827] transition-colors cursor-pointer"
                  onClick={() => setShowConfirm(!showConfirm)}
                  tabIndex={-1}
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
              {hasConfirmTyped ? (
                passwordsMatchLive ? (
                  <p className="text-[#16a34a] text-[12px] mt-1 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    Passwords match
                  </p>
                ) : (
                  <p
                    id="confirmPassword-error"
                    className="text-[#dc2626] text-[12px] mt-1 flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    Passwords do not match
                  </p>
                )
              ) : (
                errors.confirmPassword && (
                  <p
                    id="confirmPassword-error"
                    className="text-[#dc2626] text-[12px] mt-1"
                  >
                    {errors.confirmPassword.message}
                  </p>
                )
              )}
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full h-10 bg-[#047857] hover:bg-[#065f46] text-white font-medium rounded-[8px] text-[14px] transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? "Registering..." : "Create account"}
            </button>

            <p className="text-center text-[#6b7487] text-[12px]">
              By creating an account, you agree to our{" "}
              <Link href="/privacy-policy" className="text-[#047857] hover:underline font-medium">
                Privacy Policy
              </Link>
              .
            </p>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-[#111827]/[0.08]" />
            <span className="text-[#6b7487] text-[12px]">or</span>
            <div className="flex-1 h-px bg-[#111827]/[0.08]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={googleLoading || loading}
            className="w-full h-10 flex items-center justify-center gap-2.5 px-4 rounded-[8px] border border-[#111827]/[0.14] bg-white hover:bg-[#f5f7fa] text-[#111827] text-[14px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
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
            <span>
              {googleLoading ? "Connecting with Google..." : "Sign up with Google"}
            </span>
          </button>

          <p className="text-center text-[#4b5565] text-[13px] mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-[#047857] font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* OTP Verification Modal */}
      {isOtpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 px-4">
          <div className="w-full max-w-md bg-white rounded-[16px] shadow-[0_8px_24px_rgba(17,24,39,0.16)] border border-[#111827]/[0.08] p-6 sm:p-7">
            <h3 className="text-[20px] font-medium text-[#111827] text-center">
              Verify your email
            </h3>
            <p className="text-[13px] text-[#4b5565] text-center mt-1.5">
              Enter the 6-digit code sent to your email
            </p>

            <form onSubmit={handleVerifyRegistrationOtp} className="mt-6 space-y-4">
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
                    className={`w-11 h-12 text-center rounded-[8px] border bg-[#f5f7fa] focus:bg-white outline-none font-mono tabular-nums font-medium text-[18px] transition-colors duration-150 ${getOtpBoxClass(
                      otpBorderStates[index]
                    )}`}
                  />
                ))}
              </div>

              <p className="font-mono text-[12px] text-[#4b5565] text-center tabular-nums">
                Time left: {formatCountdown(resendCooldown)}
              </p>
              {otpSubmitting && (
                <p className="text-[13px] text-[#047857] text-center font-medium">
                  Verifying code...
                </p>
              )}
            </form>

            <div className="mt-5 pt-4 border-t border-[#111827]/[0.08] flex items-center justify-between gap-3 text-[13px]">
              <div className="flex items-center gap-2">
                <span className="text-[#4b5565]">Didn&apos;t receive code?</span>
                <button
                  type="button"
                  onClick={handleResendRegistrationOtp}
                  disabled={otpResending || resendCooldown > 0}
                  className={`font-medium ${
                    resendCooldown > 0 || otpResending
                      ? "text-[#6b7487] cursor-not-allowed"
                      : "text-[#047857] hover:underline cursor-pointer"
                  }`}
                >
                  {otpResending ? "Resending..." : "Resend"}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsOtpModalOpen(false)}
                className="text-[#6b7487] hover:text-[#111827] cursor-pointer"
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
