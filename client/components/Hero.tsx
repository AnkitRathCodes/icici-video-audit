"use client";

import React from "react";
import { motion, Variants } from "framer-motion";
import { Scan, Users, Mic, PenTool, FileText } from "lucide-react";

const capabilities = [
  {
    icon: Scan,
    title: "Face Detection",
    desc: "Verify user presence and match identities against photo records.",
    color: "from-orange-500/20 to-amber-500/20",
    iconColor: "text-orange-400",
  },
  {
    icon: Users,
    title: "Multi-Person Detection",
    desc: "Detect multiple faces to prevent spoofing or third-party assistance.",
    color: "from-blue-500/20 to-cyan-500/20",
    iconColor: "text-blue-400",
  },
  {
    icon: Mic,
    title: "Audio Verification",
    desc: "Perform speech analysis and check spoken credentials like PAN.",
    color: "from-emerald-500/20 to-teal-500/20",
    iconColor: "text-emerald-400",
  },
  {
    icon: FileText,
    title: "PAN Detection",
    desc: "Extract document details and match database records on the fly.",
    color: "from-purple-500/20 to-pink-500/20",
    iconColor: "text-purple-400",
  },
  {
    icon: PenTool,
    title: "Signature Verification",
    desc: "Verify ink signature authenticity and extract quality metrics.",
    color: "from-indigo-500/20 to-blue-500/20",
    iconColor: "text-indigo-400",
  },
];

export default function Hero() {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80 } },
  };

  return (
    <div className="flex flex-col items-center text-center px-6 pt-12 pb-8 max-w-5xl mx-auto">
      {/* Animated Pill Badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="mb-6 rounded-full bg-icici-orange/10 px-4 py-1.5 border border-icici-orange/20 text-xs font-semibold text-icici-orange tracking-wide uppercase"
      >
        Compliance & Security Suite
      </motion.div>

      {/* Hero Title */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-3xl"
      >
        AI-Powered{" "}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-icici-orange to-amber-400">
          Video KYC
        </span>{" "}
        Audit
      </motion.h2>

      {/* Hero Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
        className="mt-6 text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl font-light leading-relaxed"
      >
        Streamline enterprise compliance with high-performance real-time video checks. 
        Detect spoofing, verify identification, and review audio logs instantly.
      </motion.p>

      {/* Animated Capabilities Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="mt-14 w-full grid grid-cols-2 md:grid-cols-5 gap-4"
      >
        {capabilities.map((cap, idx) => {
          const Icon = cap.icon;
          return (
            <motion.div
              key={idx}
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
              className="flex flex-col items-center p-5 rounded-2xl glass-panel relative group overflow-hidden"
            >
              {/* Radial gradient hover glow */}
              <div className="absolute inset-0 bg-radial-[circle_at_center,_var(--color-icici-orange)_0%,_transparent_75%] opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none" />

              <div className={`p-3.5 rounded-xl bg-gradient-to-br ${cap.color} mb-3.5`}>
                <Icon className={`h-5 w-5 ${cap.iconColor}`} />
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-white tracking-wide">
                {cap.title}
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-500 mt-2 line-clamp-2 text-center">
                {cap.desc}
              </p>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
