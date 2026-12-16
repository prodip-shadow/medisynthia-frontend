"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Truck,
  Phone,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import axiosClient from "@/api/axiosClient";
import PrivateRoute from "@/components/PrivateRoute";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";

export default function SetupDeliveryClient() {
  const router = useRouter();
  const { user, login } = useAuth();

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [phone, setPhone] = useState("");
  const [hasExistingPhone, setHasExistingPhone] = useState(false);
  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Bangladesh",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const res = await axiosClient.get("/user/profile");
        if (!active) return;
        const profile = res.data?.data;
        if (profile) {
          if (profile.phone) {
            setPhone(profile.phone);
            setHasExistingPhone(true);
          }
          const existing =
            profile.deliveryAddress?.street
              ? profile.deliveryAddress
              : profile.address;
          if (existing) {
            setAddress({
              street: existing.street || "",
              city: existing.city || "",
              state: existing.state || "",
              postalCode: existing.postalCode || existing.zipCode || "",
              country: existing.country || "Bangladesh",
            });
          }
        }
      } catch {
        // Fallback to empty form
      } finally {
        if (active) setLoadingProfile(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const validate = () => {
    const nextErrors = {};
    if (!hasExistingPhone) {
      if (!phone.trim()) {
        nextErrors.phone = "Contact phone number is required for delivery";
      } else if (!/^01\d{9}$/.test(phone.trim())) {
        nextErrors.phone = "Phone number must be 11 digits starting with 01";
      }
    }
    if (!address.street.trim()) {
      nextErrors.street = "Street address is required";
    }
    if (!address.city.trim()) {
      nextErrors.city = "City / Upazila is required";
    }
    if (!address.state.trim()) {
      nextErrors.state = "State / District is required";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        deliveryAddress: {
          street: address.street.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          postalCode: address.postalCode.trim(),
          country: address.country.trim() || "Bangladesh",
        },
      };
      if (phone.trim()) {
        payload.phone = phone.trim();
      }

      const res = await axiosClient.put("/user/profile", payload);

      if (res.data?.success) {
        if (typeof window !== "undefined") {
          const accessToken = localStorage.getItem("accessToken");
          const refreshToken = localStorage.getItem("refreshToken");
          if (accessToken && user) {
            login({
              accessToken,
              refreshToken,
              email: user.email,
              username: res.data.data?.username || user.username,
              photoURL: res.data.data?.photoURL || user.photoURL,
              _id: user._id,
              role: user.role,
            });
          }
        }
        toast.success("Delivery address saved! You're ready for express checkout.");
        router.replace("/");
      } else {
        toast.error(res.data?.message || "Failed to save delivery address");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to save delivery address"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PrivateRoute>
      <div className="min-h-screen bg-[#f5f7fa] flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-[920px] grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#111827]/[0.08] rounded-[20px] overflow-hidden shadow-[0_2px_10px_rgba(17,24,39,0.04)]">
          {/* Left Context Panel */}
          <div className="lg:col-span-5 bg-[#f8fafc] border-b lg:border-b-0 lg:border-r border-[#111827]/[0.08] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#047857]/10 text-[#047857] text-[12px] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                Step 2 of 2 · Account Verified
              </div>

              <div className="space-y-2">
                <h1 className="text-[22px] sm:text-[25px] leading-[1.25] font-semibold tracking-[-0.02em] text-[#111827]">
                  Where should we deliver your orders?
                </h1>
                <p className="text-[13.5px] leading-5 text-[#4b5565]">
                  Add your delivery address once so your Cart &amp; Checkout are
                  always ready for one-click ordering.
                </p>
              </div>
            </div>

            <div className="space-y-3 text-[13px] text-[#4b5565]">
              <div className="flex items-start gap-2.5">
                <Truck
                  className="w-4 h-4 text-[#047857] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <span>
                  Pre-filled automatically at checkout — no need to re-type on
                  every order.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="w-4 h-4 text-[#047857] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <span>
                  You can edit or update this address anytime from your profile
                  or checkout.
                </span>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-[10px] bg-[#047857]/10 text-[#047857] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="text-[17px] font-semibold text-[#111827]">
                  Delivery Address
                </h2>
                <p className="text-[12px] text-[#6b7487]">
                  Used as your default shipping destination at checkout
                </p>
              </div>
            </div>

            {loadingProfile ? (
              <div className="space-y-3 py-6">
                <div className="h-10 rounded-[8px] bg-[#eceff4] animate-pulse" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-10 rounded-[8px] bg-[#eceff4] animate-pulse" />
                  <div className="h-10 rounded-[8px] bg-[#eceff4] animate-pulse" />
                </div>
                <div className="h-10 rounded-[8px] bg-[#eceff4] animate-pulse" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {!hasExistingPhone && (
                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Delivery contact phone <span className="text-[#dc2626]">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-[#6b7487] absolute left-3 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="tel"
                        value={phone}
                        maxLength={11}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 11);
                          setPhone(val);
                          if (errors.phone) setErrors((p) => ({ ...p, phone: "" }));
                        }}
                        placeholder="01XXXXXXXXX"
                        className={`w-full h-10 pl-9 pr-3.5 rounded-[8px] border font-mono text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors ${
                          errors.phone
                            ? "border-[#dc2626]"
                            : "border-[#111827]/[0.14] focus:border-[#047857]"
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-[#dc2626] text-[12px] mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    Street Address <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    type="text"
                    value={address.street}
                    onChange={(e) => {
                      setAddress({ ...address, street: e.target.value });
                      if (errors.street) setErrors((p) => ({ ...p, street: "" }));
                    }}
                    placeholder="House / Holding no, Road no, Area"
                    className={`w-full h-10 px-3.5 rounded-[8px] border text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors ${
                      errors.street
                        ? "border-[#dc2626]"
                        : "border-[#111827]/[0.14] focus:border-[#047857]"
                    }`}
                  />
                  {errors.street && (
                    <p className="text-[#dc2626] text-[12px] mt-1">
                      {errors.street}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      City / Upazila <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={address.city}
                      onChange={(e) => {
                        setAddress({ ...address, city: e.target.value });
                        if (errors.city) setErrors((p) => ({ ...p, city: "" }));
                      }}
                      placeholder="e.g. Dhanmondi, Dhaka"
                      className={`w-full h-10 px-3.5 rounded-[8px] border text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors ${
                        errors.city
                          ? "border-[#dc2626]"
                          : "border-[#111827]/[0.14] focus:border-[#047857]"
                      }`}
                    />
                    {errors.city && (
                      <p className="text-[#dc2626] text-[12px] mt-1">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      State / District <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={address.state}
                      onChange={(e) => {
                        setAddress({ ...address, state: e.target.value });
                        if (errors.state) setErrors((p) => ({ ...p, state: "" }));
                      }}
                      placeholder="e.g. Dhaka"
                      className={`w-full h-10 px-3.5 rounded-[8px] border text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors ${
                        errors.state
                          ? "border-[#dc2626]"
                          : "border-[#111827]/[0.14] focus:border-[#047857]"
                      }`}
                    />
                    {errors.state && (
                      <p className="text-[#dc2626] text-[12px] mt-1">
                        {errors.state}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Postal Code <span className="text-[#6b7487] font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={address.postalCode}
                      onChange={(e) =>
                        setAddress({ ...address, postalCode: e.target.value })
                      }
                      placeholder="e.g. 1205"
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] text-[14px] font-mono text-[#111827] placeholder:text-[#6b7487] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      value={address.country}
                      onChange={(e) =>
                        setAddress({ ...address, country: e.target.value })
                      }
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] text-[14px] text-[#4b5565] bg-[#eceff4] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:flex-1 h-11 bg-[#047857] hover:bg-[#065f46] text-white font-medium px-5 rounded-[10px] transition-colors flex items-center justify-center gap-2 text-[14px] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Saving delivery address..." : "Save & Complete Setup"}
                    {!submitting && <ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.replace("/")}
                    className="w-full sm:w-auto h-11 px-4 rounded-[10px] border border-[#111827]/[0.1] text-[#4b5565] hover:text-[#111827] hover:bg-[#f5f7fa] text-[13px] font-medium transition-colors cursor-pointer"
                  >
                    Skip for now
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </PrivateRoute>
  );
}
