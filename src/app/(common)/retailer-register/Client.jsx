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
  Building,
  User,
  ArrowRight,
  Clock,
  Mail,
  RefreshCw,
  Info,
} from "lucide-react";

export default function RetailerRegisterClient() {
  const router = useRouter();
  const { user, isAuthenticated, isRetailer, retailerData, retailerStatus, refreshRetailerStatus, login } = useAuth();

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
  const [step, setStep] = useState(1);
  const [otpCode, setOtpCode] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const rawDraft = sessionStorage.getItem("pending_retailer_app");
    if (!rawDraft) return;
    try {
      const draft = JSON.parse(rawDraft);
      const timer = setTimeout(() => {
        setForm((prev) => ({
          ...prev,
          sellerType: draft.sellerType || prev.sellerType,
          storeName: draft.storeName || prev.storeName,
          ownerName: draft.ownerName || prev.ownerName,
          phone: draft.phone || prev.phone,
          contactPhone: draft.contactPhone || draft.phone || prev.contactPhone,
          tradeLicenseNo: draft.tradeLicenseNo || prev.tradeLicenseNo,
          drugLicenseNo: draft.drugLicenseNo || prev.drugLicenseNo,
          street: draft.street || prev.street,
          city: draft.city || prev.city,
          state: draft.state || prev.state,
          postalCode: draft.postalCode || prev.postalCode,
          nidNo: "",
        }));
      }, 0);
      return () => clearTimeout(timer);
    } catch {
      sessionStorage.removeItem("pending_retailer_app");
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      setForm((prev) => ({
        ...prev,
        fullName: user.username || prev.fullName,
        email: user.email || prev.email,
        phone: prev.phone || user.phone || "",
        ownerName: prev.ownerName || user.username || "",
        contactPhone: prev.contactPhone || user.phone || "",
      }));
    }, 0);
    return () => clearTimeout(timer);
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.storeName.trim() || !form.ownerName.trim() || !form.tradeLicenseNo.trim() || !form.nidNo.trim()) {
      toast.error("Please fill in all required pharmacy fields marked with *");
      return;
    }

    setLoading(true);

    try {
      if (!isAuthenticated) {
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

        toast.success("Pharmacy application submitted. An OTP verification code has been sent to your email.");
        const { password: _password, confirmPassword: _confirmPassword, nidNo: _nidNo, ...safeDraft } = form;
        sessionStorage.setItem("pending_retailer_app", JSON.stringify(safeDraft));
        setRegisteredEmail(form.email.trim().toLowerCase());
        setStep(2);
        setLoading(false);
        return;
      }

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
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("pending_retailer_app");
        }
        toast.success(res.data.message || "Pharmacy partner application submitted");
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
      toast.success("Email verified successfully");

      try {
        const loginRes = await axiosClient.post("/user/login", {
          email: registeredEmail,
          password: form.password,
        });
        if (loginRes.data?.success) {
          if (typeof window !== "undefined") {
            sessionStorage.removeItem("pending_retailer_app");
          }
          const { accessToken, refreshToken, user: loggedInUser } = loginRes.data;
          login({
            accessToken,
            refreshToken,
            email: loggedInUser?.email || registeredEmail,
            username: loggedInUser?.username || form.fullName.trim(),
            photoURL: loggedInUser?.photoURL,
            _id: loggedInUser?.id || loggedInUser?._id,
            role: loggedInUser?.role || "user",
          });
          await refreshRetailerStatus();
          toast(
            () => (
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#d97706] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-[13px] text-[#111827]">
                    Application under review
                  </p>
                  <p className="text-[12px] text-[#4b5565] mt-0.5">
                    Your pharmacy application has been submitted for admin verification.
                  </p>
                </div>
              </div>
            ),
            { duration: 6000 }
          );
          router.push("/dashboard");
          return;
        }
      } catch {
        toast.success("Redirecting to login page...");
        router.push("/login");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP code");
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
      toast.success("A new OTP has been sent to your email");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setResendingOtp(false);
    }
  };

  if (isRetailer) {
    return (
      <div className="min-h-[75vh] bg-[#f5f7fa] flex items-center justify-center py-12 px-4">
        <div className="bg-white rounded-[16px] p-8 border border-[#111827]/[0.08] max-w-lg w-full text-center">
          <div className="w-12 h-12 rounded-[12px] bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#047857] mx-auto flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h1 className="text-[22px] font-medium text-[#111827] mb-2">
            Verified pharmacy partner
          </h1>
          <p className="text-[#4b5565] text-[14px] leading-5 mb-6">
            Your pharmacy store{" "}
            <span className="font-medium text-[#111827]">{retailerData?.storeName}</span>{" "}
            is verified and active on the MediSynthia network.
          </p>
          <Link
            href="/dashboard"
            className="h-10 px-5 inline-flex items-center gap-2 bg-[#047857] hover:bg-[#065f46] text-white font-medium text-[14px] rounded-[8px] transition-colors duration-150"
          >
            Open retailer dashboard
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    );
  }

  if (retailerStatus === "pending") {
    return (
      <div className="min-h-[75vh] bg-[#f5f7fa] flex items-center justify-center py-12 px-4">
        <div className="bg-white rounded-[16px] p-8 border border-[#111827]/[0.08] max-w-lg w-full text-center">
          <div className="w-12 h-12 rounded-[12px] bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#d97706] mx-auto flex items-center justify-center mb-4">
            <Clock className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h1 className="text-[22px] font-medium text-[#111827] mb-2">
            Application under review
          </h1>
          <p className="text-[#4b5565] text-[14px] leading-5 mb-6">
            We received your pharmacy registration details for{" "}
            <span className="font-medium text-[#111827]">{retailerData?.storeName}</span>.
            Our verification team is checking your Trade and Drug License.
          </p>
          <Link
            href="/dashboard"
            className="h-10 px-5 inline-flex items-center gap-2 bg-[#047857] hover:bg-[#065f46] text-white font-medium text-[14px] rounded-[8px] transition-colors duration-150"
          >
            Check status on dashboard
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="min-h-[75vh] bg-[#f5f7fa] flex items-center justify-center py-12 px-4">
        <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-6 sm:p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#047857] rounded-[12px] mx-auto flex items-center justify-center mb-4">
            <Mail className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h1 className="text-[22px] font-medium text-[#111827] mb-2">
            Email verification
          </h1>
          <p className="text-[13px] text-[#4b5565] mb-6 leading-5">
            A 6-digit OTP verification code has been sent to{" "}
            <span className="font-mono text-[#111827]">{registeredEmail}</span>.
          </p>

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="w-full h-12 tracking-[0.35em] text-center text-[20px] font-mono tabular-nums font-medium rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 outline-none"
            />

            <button
              type="submit"
              disabled={verifyingOtp || otpCode.length !== 6}
              className="w-full h-10 rounded-[8px] bg-[#047857] hover:bg-[#065f46] text-white font-medium text-[14px] transition-colors duration-150 disabled:opacity-50 cursor-pointer"
            >
              {verifyingOtp ? "Verifying..." : "Verify and open dashboard"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-[13px] text-[#6b7487] pt-4 border-t border-[#111827]/[0.08]">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendingOtp}
              className="text-[#047857] font-medium hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${resendingOtp ? "animate-spin" : ""}`}
                strokeWidth={1.5}
              />
              Resend OTP
            </button>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="hover:text-[#111827] cursor-pointer"
            >
              Change details
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-6 sm:mb-8 space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-white border border-[#111827]/[0.08] text-[#047857] text-[12px] font-medium">
            <Store className="w-3.5 h-3.5" strokeWidth={1.5} />
            Pharmacy partner network
          </div>
          <h1 className="text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] font-medium text-[#111827]">
            Register your pharmacy on MediSynthia
          </h1>
          <p className="text-[14px] text-[#4b5565] leading-5 max-w-2xl">
            Access wholesale medicine requisitions, fulfill orders via digital Challan, and list verified stock for online customers.
          </p>
        </header>

        {/* Registration Card */}
        <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-5 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {!isAuthenticated && (
              <div className="space-y-4 pb-6 border-b border-[#111827]/[0.08]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[16px] font-medium text-[#111827] inline-flex items-center gap-2">
                    <User className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                    1. Pharmacist / owner account details
                  </h2>
                  <p className="text-[12px] text-[#6b7487]">
                    Already have an account?{" "}
                    <Link href="/login" className="text-[#047857] font-medium hover:underline">
                      Sign in first
                    </Link>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Full legal name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Pharmacist full name"
                      value={form.fullName}
                      onChange={(e) =>
                        setForm({ ...form, fullName: e.target.value, ownerName: e.target.value })
                      }
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Email address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="pharmacy@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Mobile number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="017xxxxxxxx"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value, contactPhone: e.target.value })
                      }
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 font-mono text-[14px] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Account password *
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Minimum 8 characters"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Confirm password *
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Re-type password"
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h2 className="text-[16px] font-medium text-[#111827] inline-flex items-center gap-2">
                <Building className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                2. Pharmacy store and license credentials
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    Pharmacy / store name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Popular Pharma & Medical Hall"
                    value={form.storeName}
                    onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    Pharmacist / managing owner *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Owner's full name"
                    value={form.ownerName}
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    Trade license number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TRAD/DNCC/012948/2024"
                    value={form.tradeLicenseNo}
                    onChange={(e) => setForm({ ...form, tradeLicenseNo: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 font-mono text-[14px] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    DGDA drug license number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. DGDA-DL-883491"
                    value={form.drugLicenseNo}
                    onChange={(e) => setForm({ ...form, drugLicenseNo: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 font-mono text-[14px] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    Pharmacist National ID (NID) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="10, 13, or 17 digit NID"
                    value={form.nidNo}
                    onChange={(e) => setForm({ ...form, nidNo: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 font-mono text-[14px] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    Store phone / hotline
                  </label>
                  <input
                    type="tel"
                    placeholder="017xxxxxxxx"
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 font-mono text-[14px] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1">
                  Pharmacy location and address
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Street / market / plaza address"
                    value={form.street}
                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none sm:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="City (e.g. Dhaka)"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                  />
                </div>
              </div>

              <div className="bg-[#f5f7fa] rounded-[12px] p-4 border border-[#111827]/[0.08] text-[13px] text-[#4b5565] space-y-1.5">
                <p className="font-medium flex items-center gap-2 text-[#111827]">
                  <ShieldCheck className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                  MediSynthia pharmacy partner benefits
                </p>
                <ul className="space-y-1 pl-5 list-disc leading-5">
                  <li>Broadcast emergency medicine requisitions to neighboring pharmacies</li>
                  <li>Supply medicines and issue automated digital Challans with tracking</li>
                  <li>Sell approved medicines to retail customers nationwide</li>
                  <li>Pharmacist verified credibility and central compliance support</li>
                </ul>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-[8px] bg-[#047857] hover:bg-[#065f46] text-white font-medium text-[14px] transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {loading
                  ? "Submitting application..."
                  : "Submit pharmacy partner application"}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
