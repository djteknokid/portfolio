"use client";

import { useEffect } from "react";

export type QA = {
  q: string;
  a: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  questions: QA[];
};

export default function InterviewDrawer({ open, onClose, questions }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/20 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#1a2235]/8">
          <div>
            <p className="text-xs text-[#1a2235]/40 tracking-widest uppercase mb-0.5">Interview Prep</p>
            <h2 className="text-sm font-bold text-[#1a2235]">Likely questions</h2>
          </div>
          <button
            onClick={onClose}
            className="text-xs text-[#1a2235]/30 hover:text-[#1a2235] transition-colors tracking-widest uppercase cursor-pointer"
          >
            ✕ close
          </button>
        </div>

        {/* Questions */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {questions.map((item, i) => (
            <div key={i} className="border-b border-[#1a2235]/6 pb-6 last:border-0">
              <p className="text-xs font-semibold text-[#1a2235] mb-2 leading-snug">{item.q}</p>
              {item.a ? (
                <p className="text-xs text-[#1a2235]/55 leading-relaxed">{item.a}</p>
              ) : (
                <p className="text-xs text-[#1a2235]/20 italic">Answer placeholder — to be filled in.</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
