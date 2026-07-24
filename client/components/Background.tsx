"use client";

import React from "react";
import { motion } from "framer-motion";

export default function Background() {
  return (
    <div className="fixed inset-0 -z-50 overflow-hidden bg-dashboard-bg">
      {/* Mesh Grid Overlay */}
      <div className="absolute inset-0 mesh-grid opacity-35" />

      {/* Floating Light Blobs */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Orange Blob - Top Left */}
        <motion.div
          className="absolute h-[35rem] w-[35rem] rounded-full bg-icici-orange/8 opacity-25 blur-[120px]"
          animate={{
            x: [-100, 100, -50],
            y: [-50, 80, -20],
            scale: [1, 1.15, 0.95],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
        />

        {/* Blue Blob - Bottom Right */}
        <motion.div
          className="absolute h-[40rem] w-[40rem] rounded-full bg-icici-blue/15 opacity-30 blur-[140px]"
          animate={{
            x: [150, -80, 100],
            y: [120, -60, 50],
            scale: [1.1, 0.9, 1.05],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
        />

        {/* Subtle Violet Accent Blob - Middle Left */}
        <motion.div
          className="absolute h-[25rem] w-[25rem] rounded-full bg-[#6366f1]/5 opacity-20 blur-[100px]"
          animate={{
            x: [-200, 150, -100],
            y: [100, -120, 200],
            scale: [0.85, 1.1, 0.9],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Dark vignette overlay */}
      <div className="absolute inset-0 bg-radial-[circle_at_center,_transparent_40%,_#030305_95%] opacity-90" />
    </div>
  );
}
