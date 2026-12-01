"use client";

import React from "react";
import { motion, Variants } from "framer-motion";
import {
  CheckCircle,
  XCircle,
  RefreshCw,
  Download,
  Database,
  Brain,
} from "lucide-react";
import { AuditResponse } from "@/types/audit";
import ResultCard from "./ResultCard";

interface ResultsProps {
  auditData: AuditResponse;
  isDemo: boolean;
  onReset: () => void;
}

// Custom parser to extract JSON metrics and text logs from the agent report markdown
function parseAgentReport(reportText?: string | null) {
  let parsedJson = {
    pan_stated: false,
    confidence: 0,
    suspicious: false,
    fraud_risk: "low",
  };

  const safeReportText = typeof reportText === "string" ? reportText : "";

  // 1. Extract JSON block
  const jsonMatch = safeReportText.match(/```json\n([\s\S]*?)\n```/);
  if (jsonMatch && jsonMatch[1]) {
    try {
      parsedJson = JSON.parse(jsonMatch[1]);
    } catch (e) {
      console.error("Failed to parse nested agent JSON evaluation:", e);
    }
  }

  // 2. Extract reasoning section (text following the JSON block)
  const parts = safeReportText.split(/```json[\s\S]*?```/);
  let reasoningText = parts.length > 1 ? parts[1].trim() : safeReportText;

  // Clean up introductory header
  reasoningText = reasoningText.replace(/Here's the reasoning behind the evaluation:/i, "").trim();

  // 3. Parse individual list questions and answers
  const lines = reasoningText.split("\n").map((l) => l.trim()).filter(Boolean);
  const parsedLines = lines.map((line) => {
    // Matches: "1. Was PAN clearly stated? **Yes** (reasoning info)"
    const match = line.match(/^\d+\.\s+([^?]+\?)\s*\*\*(.*?)\*\*(.*)/);
    if (match) {
      return {
        isItem: true,
        question: match[1].trim(),
        answer: match[2].trim(),
        extra: match[3].trim().replace(/^,\s*/, ""), // Strip leading commas
      };
    }
    return {
      isItem: false,
      text: line,
    };
  });

  return { parsedJson, parsedLines };
}

export default function Results({ auditData, isDemo, onReset }: ResultsProps) {
  const { checks, passed } = auditData;
  const { parsedJson, parsedLines } = parseAgentReport(checks.audio.details.agent_report);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full max-w-6xl mx-auto px-6 mt-8 space-y-6 pb-16"
    >
      {/* Demo Badge Alert & Header Banner */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-white">
            Audit Results Report
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">
            Automated KYC verification assessment details
          </p>
        </div>

        {/* Demo Data Status Banner */}
        {isDemo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 bg-amber-950/20 border border-amber-500/20 rounded-full px-4 py-1.5 text-xs text-amber-400 font-semibold"
          >
            <Database className="h-3.5 w-3.5" />
            <span>Demo Data Mode Enabled</span>
          </motion.div>
        )}
      </div>

      {/* Main Grid: Overall Banner & Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Large Overall Result Card */}
        <motion.div
          variants={itemVariants}
          className="md:col-span-2 glass-panel rounded-3xl p-6 relative overflow-hidden"
        >
          {/* Inner status glow background */}
          <div className={`absolute top-0 left-0 w-80 h-80 blur-[120px] opacity-10 rounded-full ${
            passed ? "bg-emerald-500" : "bg-red-500"
          }`} />

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            {/* Visual Circular Shield Check */}
            <div className="flex items-center gap-4.5">
              <div className={`h-16 w-16 rounded-2xl flex items-center justify-center border ${
                passed 
                  ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-400" 
                  : "bg-red-950/30 border-red-500/30 text-red-400"
              }`}>
                {passed ? (
                  <CheckCircle className="h-10 w-10" />
                ) : (
                  <XCircle className="h-10 w-10" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-white tracking-wide">
                  Overall Verdict: {passed ? "PASSED" : "FLAGGED / SUSPICIOUS"}
                </h2>
                <p className="text-slate-400 text-xs mt-1 max-w-xl">
                  {passed 
                    ? "The uploaded video KYC session meets all regulatory compliance checklists. Facial identity matches, document credentials verified, and audio logs confirm user declaration."
                    : "The video KYC session was flagged. Discrepancies were found in acoustic speech checks or documentation match verification. Please review individual indicators below."
                  }
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <button
                onClick={onReset}
                className="px-4.5 py-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Audit Another Video
              </button>
              <button
                onClick={() => alert("Report download triggered successfully (Demo).")}
                className="px-4.5 py-3.5 rounded-xl bg-gradient-to-r from-icici-orange to-amber-500 hover:from-icici-orange-hover text-white text-xs font-bold shadow-[0_4px_15px_rgba(245,130,32,0.2)] transition-all duration-200 cursor-pointer flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export Report PDF
              </button>
            </div>
          </div>
        </motion.div>

        {/* 1. Vision Verification Card */}
        <motion.div variants={itemVariants}>
          <ResultCard
            type="face"
            passed={checks.vision.passed}
            title="Vision Compliance Audit"
            details={
              <>
                <div className="flex justify-between items-center py-0.5">
                  <span>Face Presence Check:</span>
                  <span className={`font-semibold flex items-center gap-1.5 ${checks.vision.details.face_presence.passed ? "text-emerald-400" : "text-red-400"}`}>
                    {checks.vision.details.face_presence.passed ? "Passed" : "Failed"} ({checks.vision.details.face_presence.frames_with_faces} frames)
                  </span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span>Identity Continuity:</span>
                  <span className={`font-semibold ${checks.vision.details.same_person.passed ? "text-emerald-400" : "text-red-400"}`}>
                    {checks.vision.details.same_person.passed ? "Passed" : "Failed"} ({checks.vision.details.same_person.identity_switches} switches)
                  </span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span>Anti-Spoofing Crowd Check:</span>
                  <span className={`font-semibold ${!checks.vision.details.multiple_people.flagged ? "text-emerald-400" : "text-red-400"}`}>
                    {!checks.vision.details.multiple_people.flagged ? "Passed" : "Flagged"} (Max {checks.vision.details.multiple_people.max_people} person)
                  </span>
                </div>
              </>
            }
            visual={
              <div className="relative w-full h-full flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="h-20 w-20 text-emerald-500">
                  <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="1" strokeDasharray="3,3" fill="none" />
                  <path d="M30 40 Q50 30 70 40 Q75 65 50 80 Q25 65 30 40 Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <circle cx="42" cy="45" r="2" fill="currentColor" />
                  <circle cx="58" cy="45" r="2" fill="currentColor" />
                  <path d="M50 48 V58 H47" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <path d="M40 68 Q50 74 60 68" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <path d="M20 25 H25 M20 25 V30" stroke="currentColor" strokeWidth="2" />
                  <path d="M80 25 H75 M80 25 V30" stroke="currentColor" strokeWidth="2" />
                  <path d="M20 75 H25 M20 75 V70" stroke="currentColor" strokeWidth="2" />
                  <path d="M80 75 H75 M80 75 V70" stroke="currentColor" strokeWidth="2" />
                </svg>
                <div className="absolute top-1 right-2 text-[8px] font-mono text-emerald-400 bg-emerald-950/20 px-1 border border-emerald-900/30">
                  FACIAL MESH: SECURE
                </div>
              </div>
            }
          />
        </motion.div>

        {/* 2. Audio & Identity Verification Card */}
        <motion.div variants={itemVariants}>
          <ResultCard
            type="audio"
            passed={checks.audio.passed}
            title="Audio & Identity Compliance"
            details={
              <>
                <div className="flex justify-between items-center py-0.5">
                  <span>Speech Auditing:</span>
                  <span className={`font-semibold ${checks.audio.passed ? "text-emerald-400" : "text-red-400"}`}>
                    {checks.audio.passed ? "Speech Passed" : "Acoustic Flag Triggered"}
                  </span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span>PAN Extraction (OCR):</span>
                  <span className={`font-semibold ${checks.audio.details.pan_found ? "text-emerald-400" : "text-amber-400"}`}>
                    {checks.audio.details.pan_found ? checks.audio.details.pan : "Not Found (Null)"}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 mt-1">
                  <span className="text-[10px] text-slate-500">Transcribed Statement:</span>
                  <p className="text-[10px] text-slate-400 bg-slate-950/60 p-2 rounded border border-slate-900 leading-normal max-h-16 overflow-y-auto font-mono">
                    &quot;{checks.audio.details.transcript}&quot;
                  </p>
                </div>
              </>
            }
            visual={
              <div className="relative w-full h-full flex flex-col justify-center items-center px-2">
                {/* Audio wave visualizer representing alert state */}
                <div className="flex items-center gap-0.75 h-10 mb-2">
                  {[12, 18, 8, 14, 4, 16, 22, 18, 12, 16, 8, 14, 4, 10, 6].map((h, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [h, h * 0.3, h] }}
                      transition={{
                        duration: 1.0,
                        repeat: Infinity,
                        delay: i * 0.05,
                      }}
                      className={`w-1 rounded-full ${checks.audio.passed ? "bg-emerald-400" : "bg-red-400"}`}
                      style={{ height: h }}
                    />
                  ))}
                </div>
                <span className={`text-[9px] font-mono tracking-wider ${checks.audio.passed ? "text-emerald-400" : "text-red-400"}`}>
                  {checks.audio.passed ? "AUDIO FREQUENCY REGULAR" : "ACOUSTICS ANOMALY DETECTED"}
                </span>
              </div>
            }
          />
        </motion.div>

        {/* 3. AI Agent Audit Report Card (Full Width) */}
        <motion.div
          variants={itemVariants}
          className="md:col-span-2 glass-panel rounded-3xl p-6 relative overflow-hidden"
        >
          <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4 mb-5">
            <div className="p-2.5 rounded-xl bg-icici-orange/10 border border-icici-orange/20 text-icici-orange">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-200">AI Agent Verification Report</h3>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                Regulatory Decision Model Evaluation
              </p>
            </div>
          </div>

          {/* AI Metrics KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-4 text-center">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">
                Confidence Score
              </span>
              <span className="text-xl font-bold text-white font-mono block mt-1">
                {(parsedJson.confidence * 100).toFixed(0)}%
              </span>
            </div>

            <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-4 text-center">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">
                Suspicious Activity
              </span>
              <span className={`text-xl font-bold font-mono block mt-1 ${
                parsedJson.suspicious ? "text-red-400" : "text-emerald-400"
              }`}>
                {parsedJson.suspicious ? "YES" : "NO"}
              </span>
            </div>

            <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-4 text-center">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">
                Fraud Risk
              </span>
              <span className={`text-xl font-bold font-mono block mt-1 ${
                parsedJson.fraud_risk === "high"
                  ? "text-red-400"
                  : parsedJson.fraud_risk === "medium"
                  ? "text-amber-400"
                  : "text-emerald-400"
              }`}>
                {parsedJson.fraud_risk.toUpperCase()}
              </span>
            </div>

            <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-4 text-center">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">
                PAN Stated Verbally
              </span>
              <span className={`text-xl font-bold font-mono block mt-1 ${
                parsedJson.pan_stated ? "text-emerald-400" : "text-red-400"
              }`}>
                {parsedJson.pan_stated ? "YES" : "NO"}
              </span>
            </div>
          </div>

          {/* Reasoning Points Checklist */}
          <div className="space-y-4 font-sans text-xs">
            <h4 className="text-xs font-bold text-slate-400 tracking-wide uppercase mb-3">
              Evaluation Reasoning & Signals
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {parsedLines.map((item, idx) => {
                if (item.isItem) {
                  const question = item.question || "";
                  const answer = item.answer || "";
                  
                  // Determine status styling depending on the answer
                  const isSuspiciousQuery = question.toLowerCase().includes("suspicious");
                  const isFailedAnswer = 
                    (answer.toLowerCase() === "no" && !isSuspiciousQuery) ||
                    (answer.toLowerCase() === "yes" && isSuspiciousQuery);
                  
                  const isPartial = answer.toLowerCase().includes("partially");

                  const badgeColor = isFailedAnswer
                    ? "bg-red-950/30 border-red-500/20 text-red-400"
                    : isPartial
                    ? "bg-amber-950/30 border-amber-500/20 text-amber-400"
                    : "bg-emerald-950/30 border-emerald-500/20 text-emerald-400";

                  return (
                    <div
                      key={idx}
                      className="bg-slate-950/20 border border-slate-900/60 rounded-xl p-4 flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-semibold text-slate-300">
                          {idx + 1}. {question}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase shrink-0 ${badgeColor}`}>
                          {answer}
                        </span>
                      </div>
                      
                      {item.extra && (
                        <p className="text-[11px] text-slate-500 mt-2 leading-relaxed font-light">
                          {item.extra}
                        </p>
                      )}
                    </div>
                  );
                } else {
                  return (
                    <div key={idx} className="md:col-span-2 text-slate-400 py-1 font-light italic">
                      {item.text}
                    </div>
                  );
                }
              })}
            </div>
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
}
