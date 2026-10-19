'use client';

import React, { useState } from "react";
import { Eye, EyeOff, ShieldAlert, CheckCircle2, ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import axiosClient from "@/api/axiosClient";
import { setupTokenRefresh, clearTokenRefresh } from "@/utils/tokenManager";
import { useAuth } from "@/context/AuthContext";
import { auth, googleProvider } from "@/firebase";
import { signInWithPopup } from "firebase/auth";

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

  // Unverified OTP handling
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpResending, setOtpResending] = useState(false);

  const router = useRouter();
  const { login } = useAuth();

  const handlePostLoginRedirect = (userData) => {
    // If retailer info is in sessionStorage, auto-submit to backend
    const savedRetailer = typeof window !== "undefined" ? sessionStorage.getItem("pending_retailer_app") : null;
    if (savedRetailer) {
      try {
        const parsed = JSON.parse(savedRetailer);
        axiosClient.post("/retailer/apply", {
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
        }).then(() => {
          sessionStorage.removeItem("pending_retailer_app");
        }).catch(err => {
          console.error("Retailer auto-apply error:", err);
        });
      } catch (e) {
        console.error(e);
      }
    }

    if (userData?.isRetailer || userData?.role === "retailer") {
      if (userData?.retailerStatus === "pending") {
        toast((t) => (
          <div className="flex items-start gap-2">
            <span className="text-amber-500 font-bold">ℹ️</span>
            <div>
              <p className="font-semibold text-gray-800">Application Under Review</p>
              <p className="text-xs text-gray-600">Your pharmacy partner application is currently under admin verification.</p>
            </div>
          </div>
        ), { duration: 5000 });
      } else {
        toast.success("Welcome to Pharmacy Partner Dashboard!");
      }
      setTimeout(() => router.replace("/dashboard"), 1200);
      return;
    }

    toast.success("Login successful!");
    setTimeout(() => router.replace("/"), 1200);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await axiosClient.post("/user/login", {
        email: data.email.trim(),
        password: data.password,
      });

      if (!res.data.success) {
        toast.error(res.data.message || "Login failed!");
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
        axiosClient.post("/user/refresh-token", {
          refreshToken: typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null
        }).catch(() => {
          clearTokenRefresh();
          router.push("/login");
        });
      });

      handlePostLoginRedirect(backendUser);

    } catch (err) {
      if (err.response?.status === 403 && (err.response?.data?.isUnverified || err.response?.data?.message?.toLowerCase().includes("verify"))) {
        const email = err.response?.data?.email || data.email.trim();
        setUnverifiedEmail(email);
        toast.error("Your email is not verified yet. Please enter the OTP sent to your email.");
        return;
      }
      const errorMsg = err.response?.data?.message || err.message || "Login failed!";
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
      toast.success(res.data?.message || "Email verified successfully! You can now log in.");
      setUnverifiedEmail("");
      setOtpInput("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP code!");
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
      toast.success("A new OTP has been sent to your email!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP!");
    } finally {
      setOtpResending(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;
      const idToken = await googleUser.getIdToken();

      const res = await axiosClient.post("/user/google-auth", {
        idToken,
        name: googleUser.displayName || googleUser.email?.split("@")[0] || "User",
        email: googleUser.email,
        photoURL: googleUser.photoURL || null,
      });

      if (!res.data.success) {
        toast.error(res.data.message || "Google authentication failed!");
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
        email: googleUser.email,
        username: backendUser?.username || googleUser.displayName,
        photoURL: backendUser?.photoURL || googleUser.photoURL,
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
      if (err.code === "auth/popup-closed-by-user") {
        toast.error("Google login popup was closed");
      } else if (err.code === "auth/cancelled-popup-request") {
        // cancelled
      } else {
        const errorMsg =
          err.response?.data?.message || err.message || "Google login failed!";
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
    <div className="flex items-center justify-center min-h-[85vh] py-16 bg-gradient-to-r from-emerald-400 via-emerald-600 to-emerald-400 animate-gradient-x px-4">
      <div className="bg-white bg-opacity-20 backdrop-blur-lg rounded-3xl shadow-2xl w-full max-w-5xl flex flex-col md:flex-row overflow-hidden border border-white/30">
        <div className="md:flex-1 hidden md:flex flex-col items-center justify-center p-10 bg-emerald-700 text-white">
          <h1 className="text-4xl font-bold mb-4 text-center">Welcome to MediSynthia</h1>
          <p className="text-emerald-100 mb-6 text-center text-sm leading-relaxed max-w-sm">
            Your one-stop online pharmacy & retail medicine network. Manage orders, requisitions, and genuine medicines.
          </p>
          <img src="/assets/l.png" alt="Medicines Illustration" className="rounded-xl shadow-lg max-h-56 object-contain" />
        </div>

        <div className="md:flex-1 p-8 md:p-12 flex items-center justify-center bg-white/95 backdrop-blur">
          <div className="w-full max-w-md">

            {unverifiedEmail ? (
              /* OTP Verification Form for Unverified Users */
              <div className="animate-in fade-in zoom-in-95 duration-200">
                <button
                  type="button"
                  onClick={() => setUnverifiedEmail("")}
                  className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-emerald-700 font-medium mb-4"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Login
                </button>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl mb-5 flex items-start gap-3">
                  <ShieldAlert className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-amber-900">Email Verification Required</h3>
                    <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                      Please enter the 6-digit OTP code sent to your email address: <span className="font-semibold underline">{unverifiedEmail}</span>
                    </p>
                  </div>
                </div>

                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      6-Digit OTP Code:
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="e.g. 123456"
                      className="w-full tracking-widest text-center text-2xl font-mono font-bold py-3 rounded-xl border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={otpVerifying || otpInput.length !== 6}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {otpVerifying ? "Verifying..." : "Verify Account"}
                  </button>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={otpResending}
                      className="text-xs text-emerald-600 hover:underline flex items-center gap-1 font-medium"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${otpResending ? "animate-spin" : ""}`} />
                      Resend OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnverifiedEmail("")}
                      className="text-xs text-gray-500 hover:underline"
                    >
                      Back to password login
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* Regular Login Form */
              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2 text-center">Login</h2>
                <p className="text-xs text-gray-500 text-center mb-6">
                  Log in to access your MediSynthia account or Pharmacy Dashboard
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="relative">
                    <input
                      type="email"
                      {...register("email")}
                      placeholder="Enter your email address (e.g., user@example.com)"
                      className={`w-full px-4 py-3 rounded-xl border ${errors.email ? "border-red-500" : "border-gray-300"
                        } bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm`}
                      autoComplete="email"
                    />
                    {errors.email && (
                      <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      {...register("password")}
                      placeholder="Enter your password (min. 8 characters)"
                      className={`w-full px-4 py-3 rounded-xl border ${errors.password ? "border-red-500" : "border-gray-300"
                        } bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition text-sm`}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="absolute top-1/2 right-4 transform -translate-y-1/2 text-gray-400 hover:text-gray-700 transition"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    {errors.password && (
                      <p className="text-red-600 text-xs mt-1">{errors.password.message}</p>
                    )}
                  </div>

                  <div className="text-right">
                    <Link href="/forgot-password" className="text-xs text-emerald-600 hover:underline">
                      Forgot Password?
                    </Link>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || googleLoading}
                    className={`w-full text-white font-semibold py-3 rounded-xl shadow-lg transform transition text-sm ${loading
                      ? "bg-emerald-400 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-700 hover:scale-[1.01]"
                      }`}
                  >
                    {loading ? "Logging in..." : "Login to Account"}
                  </button>
                </form>

                <div className="my-5 flex items-center">
                  <hr className="flex-1 border-gray-300" />
                  <span className="mx-2 text-gray-400 text-xs">or</span>
                  <hr className="flex-1 border-gray-300" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={googleLoading || loading}
                  className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 hover:shadow-sm transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-xs text-sm"
                >
                  {googleLoading ? (
                    <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  ) : (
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
                  )}
                  <span>{googleLoading ? "Connecting with Google..." : "Continue with Google"}</span>
                </button>

                <p className="text-center text-gray-700 text-xs mt-6">
                  Don&apos;t have an account?{" "}
                  <Link href="/register" className="text-emerald-600 font-semibold hover:underline">
                    Sign Up
                  </Link>
                </p>
              </div>
            )}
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
    </div>
  );
}
