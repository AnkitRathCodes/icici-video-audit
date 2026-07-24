"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileVideo, Trash2, ShieldAlert } from "lucide-react";

interface UploadCardProps {
  onStartAudit: (file: File) => void;
}

export default function UploadCard({ onStartAudit }: UploadCardProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith("video/")) {
      setError("Please upload a valid video file (MP4, MOV, WebM, etc.).");
      return;
    }
    // Limit file size to 100MB for frontend safety
    if (file.size > 100 * 1024 * 1024) {
      setError("File is too large. Maximum size allowed is 100MB.");
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  const removeFile = () => {
    setSelectedFile(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const triggerAudit = () => {
    if (selectedFile) {
      onStartAudit(selectedFile);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 35 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.35, ease: "easeOut" }}
      className="w-full max-w-xl mx-auto px-6 mt-8"
    >
      <div className="glass-panel rounded-3xl p-8 relative overflow-hidden animate-float">
        {/* Glow border background effect */}
        <div className="absolute inset-0 bg-radial-[circle_at_top,_var(--color-icici-orange)_0%,_transparent_60%] opacity-15" />

        <h3 className="text-xl font-semibold text-white tracking-wide text-center relative z-10">
          Upload KYC Video Recording
        </h3>
        <p className="text-slate-400 text-xs text-center mt-1 relative z-10">
          Supported formats: MP4, MOV, WEBM (Max 100MB)
        </p>

        {/* Drag & Drop Area */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={!selectedFile ? onButtonClick : undefined}
          className={`mt-6 relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
            dragActive
              ? "border-icici-orange bg-icici-orange/5 shadow-[0_0_20px_rgba(245,130,32,0.15)]"
              : "border-slate-800 hover:border-slate-700 bg-slate-950/20"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            onChange={handleChange}
            className="hidden"
          />

          <AnimatePresence mode="wait">
            {!selectedFile ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center text-center"
              >
                <div className="h-14 w-14 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
                  <UploadCloud className="h-6 w-6 text-slate-400" />
                </div>
                <p className="text-sm font-medium text-slate-200">
                  Drag and drop your video here
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  or <span className="text-icici-orange font-semibold hover:underline">browse files</span>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="selected"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center w-full text-center"
                onClick={(e) => e.stopPropagation()} // Stop click from reopening file dialog
              >
                <div className="h-14 w-14 rounded-full bg-icici-orange/10 border border-icici-orange/20 flex items-center justify-center mb-4">
                  <FileVideo className="h-6 w-6 text-icici-orange" />
                </div>
                <p className="text-sm font-semibold text-slate-100 max-w-[280px] truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formatBytes(selectedFile.size)}
                </p>

                {/* Remove button */}
                <button
                  type="button"
                  onClick={removeFile}
                  className="mt-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 hover:border-red-900/50 text-red-400 text-xs font-semibold transition-colors duration-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Video
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Error Messages */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-950/10 border border-red-900/20 text-red-400 text-xs"
            >
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Start Audit Button */}
        <AnimatePresence>
          {selectedFile && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 24 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden relative z-10"
            >
              <motion.button
                onClick={triggerAudit}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-icici-orange to-amber-500 text-white font-bold tracking-wide shadow-[0_4px_20px_rgba(245,130,32,0.3)] hover:shadow-[0_4px_30px_rgba(245,130,32,0.5)] transition-all duration-300 cursor-pointer flex items-center justify-center gap-2"
              >
                Start Automated Audit
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
