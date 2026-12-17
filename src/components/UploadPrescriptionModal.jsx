'use client';

import React, { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { X, Upload, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function UploadPrescriptionModal({ open, onClose, onSuccess }) {
  const { isAuthenticated, isInitialized } = useAuth();
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }
    };
  }, [filePreview]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, submitting, onClose]);

  const handleFileSelect = useCallback((selectedFile) => {
    if (!selectedFile) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "application/pdf"];
    if (!allowedTypes.includes(selectedFile.type)) {
      setErrors((prev) => ({
        ...prev,
        file: "Only PNG, JPG, or PDF files are allowed",
      }));
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        file: "File too large. Max 5MB allowed",
      }));
      return;
    }

    setFile(selectedFile);
    setFilePreview(
      selectedFile.type.startsWith("image/") && typeof window !== "undefined"
        ? URL.createObjectURL(selectedFile)
        : null
    );
    setErrors((prev) => ({ ...prev, file: null }));
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      handleFileSelect(droppedFile);
    },
    [handleFileSelect]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const removeFile = () => {
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
    }
    setFile(null);
    setFilePreview(null);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!file) {
      newErrors.file = "Please attach a prescription file";
    }
    if (!notes.trim()) {
      newErrors.notes = "Please add some notes or instructions";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!isInitialized) {
      toast.error("Checking your session, please wait a moment...");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please sign in to upload a prescription");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("notes", notes.trim());

      const res = await axiosClient.post("/prescription/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res?.data?.success) {
        toast.success(res.data.message || "Prescription uploaded successfully");
        setNotes("");
        setFile(null);
        setFilePreview(null);
        onSuccess && onSuccess(res.data.prescription);
        onClose();
      } else {
        toast.error(res?.data?.message || "Upload failed");
      }
    } catch (err) {
      const msg = err?.response?.data?.message || "Server error during upload";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${
        open ? "visible pointer-events-auto" : "invisible pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-[#111827]/40 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      {/* Right-Side Slide-Over Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-prescription-title"
        className={`fixed inset-y-0 right-0 z-50 w-[92vw] max-w-md bg-white border-l border-[#111827]/[0.08] shadow-[0_8px_24px_rgba(17,24,39,0.12)] flex flex-col will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Sticky Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#111827]/[0.08] bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <h2
                id="upload-prescription-title"
                className="text-[16px] leading-5 font-medium text-[#111827]"
              >
                Upload prescription
              </h2>
              <p className="text-[12px] leading-4 text-[#6b7487] mt-0.5">
                Pharmacist verification before dispatch
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            disabled={submitting}
            className="w-8 h-8 inline-flex items-center justify-center rounded-[8px] hover:bg-[#f5f7fa] text-[#4b5565] hover:text-[#111827] transition-colors duration-150 cursor-pointer disabled:opacity-45"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="prescription-drawer-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 space-y-5"
        >
          {/* File Dropzone */}
          <div className="space-y-2">
            <label className="block text-[13px] font-medium text-[#111827]">
              Prescription file <span className="text-[#dc2626]">*</span>
            </label>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative border rounded-[12px] p-5 text-center transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                file ? "border-solid" : "border-dashed"
              } ${
                isDragging
                  ? "border-[#047857] bg-[#f5f7fa]"
                  : errors.file
                  ? "border-[#dc2626]/50 bg-[#fef2f2]/60"
                  : "border-[#111827]/[0.16] bg-[#f5f7fa] hover:border-[#047857]/50"
              }`}
            >
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
                disabled={submitting}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              {file ? (
                <div className="relative">
                  {filePreview ? (
                    <div className="relative inline-block">
                      <Image
                        src={filePreview}
                        alt="Prescription preview"
                        width={320}
                        height={176}
                        unoptimized
                        className="max-h-44 w-auto rounded-[8px] object-contain border border-[#111827]/[0.08] bg-white"
                      />
                      <button
                        type="button"
                        onClick={removeFile}
                        aria-label="Remove file"
                        className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-[#111827]/[0.12] rounded-full inline-flex items-center justify-center shadow-[0_1px_2px_rgba(17,24,39,0.08)] hover:bg-[#fef2f2] text-[#dc2626] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  ) : (
                    <div className="relative inline-block">
                      <div className="w-12 h-12 rounded-[10px] bg-white border border-[#111827]/[0.08] flex items-center justify-center mx-auto mb-2.5">
                        <FileText className="w-5 h-5 text-[#047857]" strokeWidth={1.5} />
                      </div>
                      <p className="text-[13px] font-medium text-[#111827] truncate max-w-[260px] mx-auto">
                        {file.name}
                      </p>
                      <button
                        type="button"
                        onClick={removeFile}
                        aria-label="Remove file"
                        className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-[#111827]/[0.12] rounded-full inline-flex items-center justify-center shadow-[0_1px_2px_rgba(17,24,39,0.08)] hover:bg-[#fef2f2] text-[#dc2626] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  )}

                  <div className="mt-3 inline-flex items-center justify-center gap-1.5 text-[#047857]">
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                    <span className="font-mono text-[12px] tabular-nums font-medium">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center py-4">
                  <div className="w-11 h-11 rounded-[10px] bg-white border border-[#111827]/[0.08] flex items-center justify-center mb-3">
                    <Upload
                      className={`w-5 h-5 ${
                        isDragging ? "text-[#047857]" : "text-[#4b5565]"
                      }`}
                      strokeWidth={1.5}
                    />
                  </div>
                  <p className="text-[14px] font-medium text-[#111827]">
                    Drop file here or click to upload
                  </p>
                  <p className="font-mono text-[12px] text-[#6b7487] mt-1">
                    PNG, JPG, PDF · Max 5 MB
                  </p>
                </div>
              )}
            </div>

            {errors.file && (
              <div className="flex items-center gap-1.5 text-[#dc2626] text-[12px]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>{errors.file}</span>
              </div>
            )}
          </div>

          {/* Notes / Instructions */}
          <div className="space-y-2">
            <label className="block text-[13px] font-medium text-[#111827]">
              Notes and instructions <span className="text-[#dc2626]">*</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (e.target.value.trim()) {
                  setErrors((prev) => ({ ...prev, notes: null }));
                }
              }}
              placeholder="Instructions for the pharmacist (e.g. brand preference, quantity, or urgency)"
              rows={5}
              maxLength={500}
              disabled={submitting}
              className={`w-full px-3.5 py-2.5 bg-[#f5f7fa] border rounded-[8px] text-[14px] text-[#111827] placeholder:text-[#6b7487] resize-none focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#047857]/25 transition-[border-color,background-color] duration-150 ${
                errors.notes
                  ? "border-[#dc2626]/50 bg-[#fef2f2]/60"
                  : "border-[#111827]/[0.12] focus:border-[#047857]"
              }`}
            />
            <div className="flex items-center justify-between gap-2">
              {errors.notes ? (
                <div className="flex items-center gap-1.5 text-[#dc2626] text-[12px]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{errors.notes}</span>
                </div>
              ) : (
                <span />
              )}
              <span className="font-mono text-[11px] text-[#6b7487] tabular-nums">
                {notes.length}/500
              </span>
            </div>
          </div>
        </form>

        {/* Sticky Drawer Footer */}
        <div className="p-5 border-t border-[#111827]/[0.08] bg-[#f5f7fa] flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 h-10 px-4 bg-white hover:bg-[#eceff4] text-[#111827] border border-[#111827]/[0.12] rounded-[8px] text-[14px] font-medium transition-colors duration-150 disabled:opacity-45 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="prescription-drawer-form"
            disabled={submitting || !isInitialized}
            className="flex-1 h-10 px-4 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Upload className="w-4 h-4" strokeWidth={1.5} />
            <span>{submitting ? "Uploading..." : "Upload"}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
