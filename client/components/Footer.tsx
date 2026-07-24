import React from "react";

export default function Footer() {
  return (
    <footer className="w-full mt-auto py-8 border-t border-slate-900 bg-slate-950/20 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <p className="text-xs text-slate-500 font-medium">
            © {new Date().getFullYear()} Wipro × ICICI. All rights reserved.
          </p>
          <p className="text-[10px] text-slate-600 mt-1">
            Enterprise KYC video audit compliance interface system. Developed in collaboration.
          </p>
        </div>

        <div className="flex items-center gap-6 text-[10px] sm:text-xs font-semibold text-slate-500">
          <a href="#" className="hover:text-slate-300 transition-colors">
            RBI Guidelines
          </a>
          <div className="h-3 w-px bg-slate-800" />
          <a href="#" className="hover:text-slate-300 transition-colors">
            Security Policy
          </a>
          <div className="h-3 w-px bg-slate-800" />
          <a href="#" className="hover:text-slate-300 transition-colors">
            Terms of Service
          </a>
        </div>
      </div>
    </footer>
  );
}
