"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert } from "lucide-react";
import Background from "@/components/Background";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import UploadCard from "@/components/UploadCard";
import Processing from "@/components/Processing";
import Results from "@/components/Results";
import Footer from "@/components/Footer";
import { uploadAndAudit } from "@/lib/api";
import { AuditResponse } from "@/types/audit";

type AuditStep = "UPLOAD" | "PROCESSING" | "RESULTS";

export default function Home() {
  const [step, setStep] = useState<AuditStep>("UPLOAD");
  const [auditData, setAuditData] = useState<AuditResponse | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusText, setStatusText] = useState<string>("Initializing secure upload...");

  const startAudit = async (file: File) => {
    setErrorMessage(null);
    setStatusText("Initializing secure upload...");
    setStep("PROCESSING");

    const result = await uploadAndAudit(file, (status) => {
      setStatusText(status);
    });

    if (result.error) {
      // In case of error (e.g. backend offline), log the error
      console.warn("Backend unavailable, loading mock compliance report.");
      setErrorMessage(result.error);
    }
    
    setAuditData(result.data);
    setIsDemo(result.isDemo);
    setStep("RESULTS");
  };

  const resetAudit = () => {
    setAuditData(null);
    setIsDemo(false);
    setErrorMessage(null);
    setStep("UPLOAD");
  };

  return (
    <div className="relative min-h-screen flex flex-col antialiased">
      {/* 1. Animated background layout */}
      <Background />

      {/* 2. Top Navigation Bar */}
      <Navbar />

      <main className="flex-1 flex flex-col justify-center py-8">
        <AnimatePresence mode="wait">
          {step === "UPLOAD" && (
            <motion.div
              key="upload-phase"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center"
            >
              {/* 3. Hero capability list */}
              <Hero />
              {/* 4. Glass card upload portal */}
              <UploadCard onStartAudit={startAudit} />
            </motion.div>
          )}

          {step === "PROCESSING" && (
            <motion.div
              key="processing-phase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex items-center justify-center min-h-[450px]"
            >
              {/* 5. Processing / Scanning pipeline */}
              <Processing statusText={statusText} />
            </motion.div>
          )}

          {step === "RESULTS" && auditData && (
            <motion.div
              key="results-phase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              {/* Error banner notification if api failed but showing mock */}
              {errorMessage && (
                <div className="w-full max-w-6xl mx-auto px-6 mb-4">
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-950/20 border border-amber-900/30 text-amber-300 text-xs">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>
                      {errorMessage} Utilizing local compliance datasets for sandbox demo.
                    </span>
                  </div>
                </div>
              )}

              {/* 6. Results display report */}
              <Results
                auditData={auditData}
                isDemo={isDemo}
                onReset={resetAudit}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 7. Corporate Brand Footer */}
      <Footer />
    </div>
  );
}
