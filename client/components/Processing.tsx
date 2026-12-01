"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, Film, Terminal, Loader2 } from "lucide-react";

const messages = [
  "Detecting faces...",
  "Counting people...",
  "Extracting speech...",
  "Detecting PAN...",
  "Verifying signature...",
  "Generating audit report...",
];

interface ProcessingProps {
  statusText?: string;
}

export default function Processing({ statusText }: ProcessingProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([`[AI SYS] Initializing: ${messages[0]}`]);

  // Cycle messages and update logs
  useEffect(() => {
    const messageInterval = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev < messages.length - 1) {
          const nextIndex = prev + 1;
          const nextMsg = messages[nextIndex];
          const prevMsg = messages[prev];
          
          setLogs((currentLogs) => [
            ...currentLogs,
            `[AI SYS] COMPLETED: ${prevMsg} [SUCCESS]`,
            `[AI SYS] Initializing: ${nextMsg}`
          ]);
          return nextIndex;
        }
        return prev;
      });
    }, 1200);

    return () => clearInterval(messageInterval);
  }, []);

  // Update progress bar
  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 100) {
          return prev + 1;
        }
        return 100;
      });
    }, 50); // Takes 5 seconds to complete

    return () => clearInterval(progressInterval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="w-full max-w-4xl mx-auto px-6 mt-8 flex flex-col md:flex-row gap-6"
    >
      {/* Left side - Visual Scanner Panel */}
      <div className="flex-1 glass-panel rounded-3xl p-6 flex flex-col relative overflow-hidden h-[360px]">
        {/* Animated Laser Scanning Line */}
        <div className="animate-scan-line" />
        
        {/* Dark cyber matrix overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/30 opacity-60 pointer-events-none" />

        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5 mb-4 z-10">
          <div className="flex items-center gap-2">
            <Film className="h-4.5 w-4.5 text-icici-orange" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">
              Live Video Stream Analyzer
            </span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-900/30 animate-pulse">
            AUDITING
          </span>
        </div>

        {/* Video Scanner Mock Frame */}
        <div className="flex-1 bg-slate-950/50 rounded-2xl border border-slate-900/80 flex flex-col items-center justify-center relative overflow-hidden">
          {/* Radar Sweep Effect */}
          <div className="absolute h-56 w-56 rounded-full border border-icici-orange/5 bg-radial-[circle_at_center,_var(--color-icici-orange)_0%,_transparent_65%] opacity-5 animate-pulse" />
          
          <div className="absolute flex items-center justify-center">
            {/* Spinning external ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="h-28 w-28 rounded-full border border-dashed border-icici-orange/20"
            />
            {/* Spinning internal indicator */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute h-20 w-20 rounded-full border border-dashed border-icici-blue-accent/30"
            />
            <Cpu className="absolute h-10 w-10 text-icici-orange animate-pulse" />
          </div>

          <div className="absolute bottom-5 text-center px-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="text-sm font-semibold text-slate-200"
              >
                {messages[currentIndex]}
              </motion.div>
            </AnimatePresence>
            <p className="text-[10px] text-slate-500 font-mono mt-1">
              {statusText || "Neural network core #7 active"}
            </p>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="mt-5 z-10">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-slate-400">Total Audit Progress</span>
            <span className="text-icici-orange font-mono">{progress}%</span>
          </div>
          <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-900">
            <motion.div
              className="h-full bg-gradient-to-r from-icici-orange to-amber-500 rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      {/* Right side - Log/Terminal Output */}
      <div className="w-full md:w-[350px] glass-panel rounded-3xl p-6 flex flex-col h-[360px] bg-slate-950/40">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3.5 mb-4">
          <Terminal className="h-4.5 w-4.5 text-slate-400" />
          <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            Audit logs
          </span>
        </div>

        <div className="flex-1 font-mono text-[11px] text-slate-400 overflow-y-auto space-y-2.5 pr-1 flex flex-col justify-end">
          {logs.map((log, idx) => {
            const isCompleted = log.includes("COMPLETED");
            const isSystem = log.includes("Initializing");
            return (
              <div
                key={idx}
                className={`transition-all duration-300 ${
                  isCompleted
                    ? "text-emerald-400"
                    : isSystem
                    ? "text-slate-300"
                    : "text-slate-500"
                }`}
              >
                <span className="text-slate-600 mr-1.5">&gt;</span>
                {log}
              </div>
            );
          })}
          
          {/* Active scanning pointer */}
          <div className="flex items-center gap-1.5 text-icici-orange animate-pulse">
            <span className="text-slate-600">&gt;</span>
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>AI analysis pipeline executing...</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
