'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import axiosClient from "@/api/axiosClient";
import { useAuth } from "@/context/AuthContext";
import {
  Store,
  ShieldCheck,
  FileText,
  Building,
  User,
  Phone,
  ArrowRight,
  Clock,
  Mail,
  Lock,
  MapPin,
  Check,
  AlertCircle,
  Sparkles,
  RefreshCw,
} from "lucide-react";

export default function RetailerRegisterClient() {
  const router = useRouter();
  const { user, isAuthenticated, isRetailer, retailerData, retailerStatus, refreshRetailerStatus } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",

    sellerType: "retailer",
    storeName: "",
    ownerName: "",
    contactPhone: "",
    tradeLicenseNo: "",
    drugLicenseNo: "",
    nidNo: "",
    street: "",
    city: "Dhaka",
    state: "Dhaka",
    postalCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Form, 2: OTP
  const [otpCode, setOtpCode] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
        ownerName: user.username || prev.ownerName,
        contactPhone: user.phone || prev.contactPhone,
      }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.storeName.trim() || !form.ownerName.trim() || !form.tradeLicenseNo.trim() || !form.nidNo.trim()) {
      toast.error("Please fill in all required pharmacy fields marked with *");
      return;
    }

    setLoading(true);

    try {
      let token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

      // If user is NOT logged in, register account + pharmacy simultaneously
      if (!token) {
        if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.password) {
          toast.error("Please provide your account email, phone, and password to register");
          setLoading(false);
          return;
        }

        if (form.password.length < 8) {
          toast.error("Password must be at least 8 characters long");
          setLoading(false);
          return;
        }

        if (form.password !== form.confirmPassword) {
          toast.error("Passwords do not match");
          setLoading(false);
          return;
        }

        // Register user account AND save retailer record in backend immediately
        const regRes = await axiosClient.post("/user/register", {
          username: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          phone: form.phone.trim(),
          isRetailer: true,
          sellerType: form.sellerType,
          storeName: form.storeName.trim(),
          ownerName: form.ownerName.trim(),
          contactPhone: form.contactPhone.trim() || form.phone.trim(),
          tradeLicenseNo: form.tradeLicenseNo.trim(),
          drugLicenseNo: form.drugLicenseNo.trim(),
          nidNo: form.nidNo.trim(),
          storeAddress: {
            street: form.street.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            postalCode: form.postalCode.trim(),
            country: "Bangladesh",
          },
        });

        if (!regRes.data?.success) {
          toast.error(regRes.data?.message || "Registration failed");
          setLoading(false);
          return;
        }

        toast.success("Pharmacy application submitted! An OTP verification code has been sent to your email.");
        sessionStorage.setItem("pending_retailer_app", JSON.stringify(form));
        setRegisteredEmail(form.email.trim().toLowerCase());
        setStep(2);
        setLoading(false);
        return;
      }

      // If user IS already logged in, submit retailer application directly
      const payload = {
        sellerType: form.sellerType,
        storeName: form.storeName.trim(),
        ownerName: form.ownerName.trim(),
        phone: form.contactPhone.trim() || form.phone.trim(),
        tradeLicenseNo: form.tradeLicenseNo.trim(),
        drugLicenseNo: form.drugLicenseNo.trim(),
        nidNo: form.nidNo.trim(),
        storeAddress: {
          street: form.street.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          country: "Bangladesh",
        },
      };

      const res = await axiosClient.post("/retailer/apply", payload);

      if (res.data?.success) {
        toast.success(res.data.message || "Pharmacy Partner Application submitted successfully!");
        await refreshRetailerStatus();
        router.push("/dashboard");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit pharmacy application");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length !== 6) {
      toast.error("Please enter the 6-digit OTP code");
      return;
    }
    setVerifyingOtp(true);
    try {
      await axiosClient.post("/user/verify-registration-otp", {
        email: registeredEmail,
        otp: otpCode.trim(),
      });
      toast.success("Email verified successfully!");

      // Auto-login to land in dashboard
      try {
        const loginRes = await axiosClient.post("/user/login", {
          email: registeredEmail,
          password: form.password,
        });
        if (loginRes.data?.success) {
          localStorage.setItem("accessToken", loginRes.data.accessToken);
          localStorage.setItem("refreshToken", loginRes.data.refreshToken);
          await refreshRetailerStatus();
          toast((t) => (
            <div className="flex items-start gap-2">
              <span className="text-amber-500 font-bold">ℹ️</span>
              <div>
                <p className="font-semibold text-gray-800">Application Under Review</p>
                <p className="text-xs text-gray-600">Your pharmacy application has been submitted for admin verification.</p>
              </div>
            </div>
          ), { duration: 6000 });
          router.push("/dashboard");
          return;
        }
      } catch (loginErr) {
        toast.success("Redirecting to login page...");
        router.push("/login");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP code!");
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    setResendingOtp(true);
    try {
      await axiosClient.post("/user/resend-registration-otp", {
        email: registeredEmail,
      });
      toast.success("A new OTP has been sent to your email!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP!");
    } finally {
      setResendingOtp(false);
    }
  };

  // If already an approved retailer
  if (isRetailer) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-200">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">You are a Verified Retailer!</h2>
          <p className="text-gray-600 text-sm mb-6">
            Your pharmacy store <strong>{retailerData?.storeName}</strong> is verified and active on the MediSynthia network.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition shadow"
          >
            Open Retailer Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // If application is already pending
  if (retailerStatus === "pending") {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-amber-200">
          <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center mb-4">
            <Clock className="w-8 h-8 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Application Under Review</h2>
          <p className="text-gray-600 text-sm mb-6">
            We have received your pharmacy registration details for <strong>{retailerData?.storeName}</strong>. Our admin verification team is checking your Trade & Drug License.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition shadow"
          >
            Check Status on Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // Step 2: OTP Verification
  if (step === 2) {
    return (
      <div className="py-12 px-4 max-w-lg mx-auto">
        <div className="bg-white rounded-3xl shadow-lg border border-emerald-100 p-8 text-center">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <Mail className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Email Verification</h2>
          <p className="text-xs text-gray-600 mb-6 leading-relaxed">
            A 6-digit OTP verification code has been sent to <strong className="text-emerald-800">{registeredEmail}</strong>. Enter the code below to complete your pharmacy registration:
          </p>

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 123456"
              className="w-full tracking-widest text-center text-3xl font-mono font-bold py-3.5 rounded-2xl border-2 border-emerald-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none"
            />

            <button
              type="submit"
              disabled={verifyingOtp || otpCode.length !== 6}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition disabled:opacity-50"
            >
              {verifyingOtp ? "Verifying..." : "Verify & Open Dashboard"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendingOtp}
              className="text-emerald-600 font-semibold hover:underline flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${resendingOtp ? "animate-spin" : ""}`} />
              Resend OTP
            </button>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="hover:underline"
            >
              Change details
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-3">
          <Store className="w-3.5 h-3.5" />
          Pharmacy Partner Network
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
          Register Your Pharmacy on MediSynthia
        </h1>
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">
          Access wholesale medicine requisitions, fulfill orders from other pharmacies via digital Challan, and showcase your authentic medicine stock to thousands of online customers.
        </p>
      </div>

      {/* Main Registration Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 sm:p-10 space-y-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: User Account Information (Shown if not logged in) */}
          {!isAuthenticated && (
            <div className="space-y-4 pb-6 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-600" />
                1. Pharmacist / Owner Account Details
              </h3>
              <p className="text-xs text-gray-500">
                Already have a MediSynthia account?{" "}
                <Link href="/login" className="text-emerald-600 font-bold hover:underline">
                  Login here first
                </Link>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Full Legal Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Pharmacist full name"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value, ownerName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email Address (Gmail) *</label>
                  <input
                    type="email"
                    required
                    placeholder="yourpharmacy@gmail.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="017xxxxxxxx"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value, contactPhone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Account Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="Minimum 8 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="Re-type password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Pharmacy Business & License Credentials */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Building className="w-5 h-5 text-emerald-600" />
              2. Pharmacy Store & Legal License Credentials
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Pharmacy / Store Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Popular Pharma & Medical Hall"
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Pharmacist / Managing Owner *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Owner's full name"
                  value={form.ownerName}
                  onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Trade License Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TRAD/DNCC/012948/2024"
                  value={form.tradeLicenseNo}
                  onChange={(e) => setForm({ ...form, tradeLicenseNo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  DGDA Drug License Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. DGDA-DL-883491"
                  value={form.drugLicenseNo}
                  onChange={(e) => setForm({ ...form, drugLicenseNo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Pharmacist National ID (NID No.) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="10, 13 or 17 digit NID number"
                  value={form.nidNo}
                  onChange={(e) => setForm({ ...form, nidNo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Store Official Phone / Hotline
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 017xxxxxxxx"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                />
              </div>
            </div>

            {/* Address */}
            <div className="pt-2">
              <label className="block text-xs font-bold text-gray-700 mb-1">Pharmacy Location & Address</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Street / Market / Plaza Address"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="City (e.g. Dhaka)"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                />
              </div>
            </div>

            {/* Partner Benefits Checklist */}
            <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-100 text-xs text-emerald-900 space-y-1.5 mt-4">
              <p className="font-bold flex items-center gap-1.5 text-emerald-950">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                MediSynthia Pharmacy Partner Benefits:
              </p>
              <ul className="space-y-1 pl-5 list-disc text-emerald-800">
                <li>Broadcast emergency medicine requisitions to neighboring pharmacies.</li>
                <li>Supply medicines and issue automated official digital Challans with tracking.</li>
                <li>Sell approved medicines to retail customers nationwide through MediSynthia.</li>
                <li>Pharmacist verified credibility & central compliance support.</li>
              </ul>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-lg flex items-center justify-center gap-2"
          >
            {loading ? "Submitting Application..." : "Submit Pharmacy Partner Application"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
