'use client';

import React, { useState } from "react";
import { Eye, EyeOff, ShieldAlert, ArrowLeft, RefreshCw, Info, ShieldCheck, Truck, Clock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import axiosClient from "@/api/axiosClient";
import { setupTokenRefresh, clearTokenRefresh } from "@/utils/tokenManager";
import { useAuth } from "@/context/AuthContext";
import { getGoogleAuthCode } from "@/utils/googleOAuth";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

const loginSchema = Yup.object().shape({
  email: Yup.string()
    .required("Email is required")
    .email("Email is invalid"),
  password: Yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters"),
});

export default function LoginClient() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpResending, setOtpResending] = useState(false);

  const router = useRouter();
  const { login } = useAuth();

  const handlePostLoginRedirect = (userData) => {
    const savedRetailer =
      typeof window !== "undefined"
        ? sessionStorage.getItem("pending_retailer_app")
        : null;
    if (savedRetailer) {
      try {
        const parsed = JSON.parse(savedRetailer);
        axiosClient
          .post("/retailer/apply", {
            sellerType: parsed.sellerType || "retailer",
            storeName: parsed.storeName,
            ownerName: parsed.ownerName,
            phone: parsed.phone || parsed.contactPhone,
            tradeLicenseNo: parsed.tradeLicenseNo,
            drugLicenseNo: parsed.drugLicenseNo,
            nidNo: parsed.nidNo,
            storeAddress: parsed.storeAddress || {
              street: parsed.street || "",
              city: parsed.city || "Dhaka",
              state: parsed.state || "Dhaka",
              postalCode: parsed.postalCode || "1200",
              country: "Bangladesh",
            },
          })
          .then(() => {
            sessionStorage.removeItem("pending_retailer_app");
          })
          .catch((err) => {
            console.error("Retailer auto-apply error:", err);
          });
      } catch (e) {
        console.error(e);
      }
    }

    if (userData?.isRetailer || userData?.role === "retailer") {
      if (userData?.retailerStatus === "pending") {
        toast(
          () => (
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#d97706] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <p className="font-medium text-[13px] text-[#111827]">
                  Application under review
                </p>
                <p className="text-[12px] text-[#4b5565] mt-0.5">
                  Your pharmacy partner application is currently under admin verification.
                </p>
              </div>
            </div>
          ),
          { duration: 5000 }
        );
      } else {
        toast.success("Welcome to Pharmacy Partner Dashboard");
      }
      setTimeout(() => router.replace("/dashboard"), 1200);
      return;
    }

    toast.success("Login successful");
    const needsDeliverySetup =
      !userData?.isProfileComplete && !userData?.deliveryAddress?.street;
    setTimeout(
      () => router.replace(needsDeliverySetup ? "/setup-delivery" : "/"),
      1200
    );
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await axiosClient.post("/user/login", {
        email: data.email.trim(),
        password: data.password,
      });

      if (!res.data.success) {
        toast.error(res.data.message || "Login failed");
        setLoading(false);
        return;
      }

      const { accessToken, refreshToken, user: backendUser } = res.data;

      if (!accessToken || !refreshToken) {
        toast.error("Invalid response from server");
        setLoading(false);
        return;
      }

      login({
        accessToken,
        refreshToken,
        email: data.email.trim(),
        role: backendUser?.role,
        _id: backendUser?.id || backendUser?._id,
        username: backendUser?.username,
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

      handlePostLoginRedirect(backendUser);
    } catch (err) {
      if (
        err.response?.status === 403 &&
        (err.response?.data?.isUnverified ||
          err.response?.data?.message?.toLowerCase().includes("verify"))
      ) {
        const email = err.response?.data?.email || data.email.trim();
        setUnverifiedEmail(email);
        toast.error("Your email is not verified yet. Enter the OTP sent to your email.");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message || "Login failed";
      toast.error(errorMsg);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpInput || otpInput.trim().length !== 6) {
      toast.error("Please enter the 6-digit OTP code");
      return;
    }
    setOtpVerifying(true);
    try {
      const res = await axiosClient.post("/user/verify-registration-otp", {
        email: unverifiedEmail,
        otp: otpInput.trim(),
      });
      toast.success(res.data?.message || "Email verified successfully. You can now sign in.");
      setUnverifiedEmail("");
      setOtpInput("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP code");
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    setOtpResending(true);
    try {
      await axiosClient.post("/user/resend-registration-otp", {
        email: unverifiedEmail,
      });
      toast.success("A new OTP has been sent to your email");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setOtpResending(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const code = await getGoogleAuthCode();
      const res = await axiosClient.post("/user/google-auth", { code });

      if (!res.data.success) {
        toast.error(res.data.message || "Google authentication failed");
        setGoogleLoading(false);
        return;
      }

      const { accessToken, refreshToken, user: backendUser } = res.data;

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

      handlePostLoginRedirect(backendUser);
    } catch (err) {
      console.error("Google sign-in error:", err);
      if (err.code === "popup_closed" || err.code === "access_denied") {
        toast.error("Google login popup was closed");
      } else {
        const errorMsg =
          err.response?.data?.message || err.message || "Google login failed";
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
    resolver: yupResolver(loginSchema),
  });

  return (
    <div className="min-h-[calc(100vh-var(--navbar-height,80px))] bg-[#f5f7fa] flex items-center justify-center py-8 sm:py-12 px-3 sm:px-6 lg:px-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Editorial Showcase (Centered Illustration) */}
        <div className="hidden lg:flex lg:col-span-6 flex-col items-center justify-center text-center p-6 space-y-6">
          <div className="space-y-2 max-w-md">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white border border-[#111827]/[0.08] text-[#047857] text-[12px] font-medium">
              MediSynthia Bangladesh
            </span>
            <h1 className="text-[32px] leading-[1.15] tracking-[-0.02em] font-medium text-[#111827]">
              Welcome back to MediSynthia
            </h1>
            <p className="text-[14px] leading-6 text-[#4b5565]">
              Manage prescriptions, track medicine deliveries, or sign in to your Pharmacy Partner dashboard.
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
          {unverifiedEmail ? (
            <div>
              <button
                type="button"
                onClick={() => setUnverifiedEmail("")}
                className="inline-flex items-center gap-1.5 text-[13px] text-[#4b5565] hover:text-[#111827] font-medium mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                Back to login
              </button>

              <div className="p-4 bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] mb-5 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#d97706] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <h2 className="text-[14px] font-medium text-[#111827]">
                    Email verification required
                  </h2>
                  <p className="text-[13px] text-[#4b5565] mt-1 leading-5">
                    Enter the 6-digit OTP sent to{" "}
                    <span className="font-mono text-[#111827]">{unverifiedEmail}</span>
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">
                    6-digit OTP code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full h-12 tracking-[0.35em] text-center text-[20px] font-mono tabular-nums font-medium rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={otpVerifying || otpInput.length !== 6}
                  className="w-full h-10 bg-[#047857] hover:bg-[#065f46] text-white text-[14px] font-medium rounded-[8px] transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  {otpVerifying ? "Verifying..." : "Verify account"}
                </button>

                <div className="flex items-center justify-between pt-2 text-[13px]">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={otpResending}
                    className="text-[#047857] hover:underline inline-flex items-center gap-1.5 font-medium cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${otpResending ? "animate-spin" : ""}`}
                      strokeWidth={1.5}
                    />
                    Resend OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnverifiedEmail("")}
                    className="text-[#6b7487] hover:text-[#111827] cursor-pointer"
                  >
                    Back to password login
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <h2 className="text-[24px] leading-8 tracking-[-0.015em] font-medium text-[#111827]">
                  Sign in
                </h2>
                <p className="text-[13px] text-[#4b5565] mt-1">
                  Access your MediSynthia account or Pharmacy Dashboard
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1.5">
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
                  />
                  {errors.email && (
                    <p className="text-[#dc2626] text-[12px] mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[13px] font-medium text-[#111827]">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-[12px] text-[#047857] hover:underline font-medium"
                    >
                      Forgot password?
                    </Link>
                  </div>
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
                      autoComplete="current-password"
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
                    <p className="text-[#dc2626] text-[12px] mt-1">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="w-full h-10 bg-[#047857] hover:bg-[#065f46] text-white font-medium rounded-[8px] text-[14px] transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="flex-1 h-px bg-[#111827]/[0.08]" />
                <span className="text-[#6b7487] text-[12px]">or</span>
                <div className="flex-1 h-px bg-[#111827]/[0.08]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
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
                  {googleLoading ? "Connecting with Google..." : "Continue with Google"}
                </span>
              </button>

              <p className="text-center text-[#4b5565] text-[13px] mt-6">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="text-[#047857] font-medium hover:underline">
                  Create account
                </Link>
              </p>

              <p className="text-center text-[#6b7487] text-[12px] mt-3">
                By signing in, you agree to our{" "}
                <Link href="/privacy-policy" className="text-[#047857] hover:underline font-medium">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
