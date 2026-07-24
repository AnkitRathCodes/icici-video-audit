"use client";

import React from "react";
import { CheckCircle2, AlertOctagon, Scan, Users, Mic, CreditCard, PenTool } from "lucide-react";

interface ResultCardProps {
  type: "face" | "people" | "audio" | "pan" | "signature";
  passed: boolean;
  title: string;
  details: React.ReactNode;
  visual: React.ReactNode;
}

export default function ResultCard({ type, passed, title, details, visual }: ResultCardProps) {
  const Icon = {
    face: Scan,
    people: Users,
    audio: Mic,
    pan: CreditCard,
    signature: PenTool,
  }[type];

  return (
    <div className="glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col relative overflow-hidden h-full">
      {/* Background glow matching status */}
      <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-10 rounded-full ${
        passed ? "bg-emerald-500" : "bg-red-500"
      }`} />

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${
            passed 
              ? "bg-emerald-950/20 border-emerald-900/30 text-emerald-400" 
              : "bg-red-950/20 border-red-900/30 text-red-400"
          }`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-200">{title}</h4>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">
              Audit Metric
            </span>
          </div>
        </div>

        {/* Status Badge */}
        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
          passed 
            ? "bg-emerald-950/30 border-emerald-500/20 text-emerald-400" 
            : "bg-red-950/30 border-red-500/20 text-red-400"
        }`}>
          {passed ? (
            <>
              <CheckCircle2 className="h-3 w-3" />
              Passed
            </>
          ) : (
            <>
              <AlertOctagon className="h-3 w-3" />
              Flagged
            </>
          )}
        </div>
      </div>

      {/* Visual representation */}
      <div className="my-4 flex-1 bg-slate-950/30 border border-slate-900/80 rounded-xl overflow-hidden flex items-center justify-center p-3 h-28 relative">
        {visual}
      </div>

      {/* Audit data details */}
      <div className="text-xs text-slate-400 border-t border-slate-800/80 pt-3 flex flex-col gap-1.5 font-sans">
        {details}
      </div>
    </div>
  );
}
