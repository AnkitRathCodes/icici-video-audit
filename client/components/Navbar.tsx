"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Cpu } from "lucide-react";

export default function Navbar() {
  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full px-6 py-4"
    >
      <div className="mx-auto max-w-7xl glass-panel rounded-2xl px-6 py-3 flex items-center justify-between">
        
        {/* Logos & Title Container */}
        <div className="flex items-center gap-5">
          {/* Wipro SVG Logo */}
          <div className="flex items-center gap-2">
            <svg
              className="h-7 w-7"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Central ring */}
              <circle cx="50" cy="50" r="16" fill="url(#wiproGradCenter)" />
              {/* Outer orbit of colorful dots */}
              <circle cx="50" cy="18" r="8" fill="#5A2D81" /> {/* Purple */}
              <circle cx="73" cy="27" r="8" fill="#005A9C" /> {/* Blue */}
              <circle cx="82" cy="50" r="8" fill="#00833E" /> {/* Green */}
              <circle cx="73" cy="73" r="8" fill="#F4A213" /> {/* Orange/Yellow */}
              <circle cx="50" cy="82" r="8" fill="#E2231A" /> {/* Red */}
              <circle cx="27" cy="73" r="8" fill="#C8102E" /> {/* Crimson */}
              <circle cx="18" cy="50" r="8" fill="#00A3E0" /> {/* Sky Blue */}
              <circle cx="27" cy="27" r="8" fill="#4A7729" /> {/* Olive */}
              <defs>
                <radialGradient
                  id="wiproGradCenter"
                  cx="0"
                  cy="0"
                  r="1"
                  gradientUnits="userSpaceOnUse"
                  gradientTransform="translate(50 50) rotate(90) scale(16)"
                >
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </radialGradient>
              </defs>
            </svg>
            <span className="hidden sm:inline text-xs font-semibold tracking-wider text-slate-400">
              WIPRO
            </span>
          </div>

          {/* Divider */}
          <div className="h-5 w-px bg-slate-800" />

          {/* ICICI SVG Logo */}
          <div className="flex items-center gap-2">
            <svg
              className="h-6 w-6"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Brand Shield Icon */}
              <path
                d="M15 25C15 25 35 15 50 10C65 15 85 25 85 25C85 25 85 65 50 90C15 65 15 25 15 25Z"
                fill="url(#iciciGrad)"
                stroke="#f58220"
                strokeWidth="4"
              />
              {/* Stylized 'i' letter in shield */}
              <path
                d="M45 42H55V72H45V42ZM45 28H55V36H45V28Z"
                fill="#ffffff"
              />
              <defs>
                <linearGradient id="iciciGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f58220" />
                  <stop offset="100%" stopColor="#024785" />
                </linearGradient>
              </defs>
            </svg>
            <span className="text-xs font-bold tracking-widest text-[#f58220]">
              ICICI
            </span>
          </div>

          {/* Divider */}
          <div className="h-5 w-px bg-slate-800" />

          {/* Main Title */}
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-icici-orange" />
            <h1 className="text-sm sm:text-base font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
              AI Video Audit
            </h1>
          </div>
        </div>

        {/* Badge status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1.5 border border-slate-800/80">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] sm:text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Cpu className="h-3 w-3 text-emerald-400" />
              Powered by AI
            </span>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
