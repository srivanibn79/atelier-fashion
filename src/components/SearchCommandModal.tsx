"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";

interface SearchCommandModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSubmitQuery: (query: string) => void;
}

const SUGGESTED_QUESTIONS = [
  "Who designed Deepika Padukone's wedding dress?",
  "Evolution of the Saree",
  "History of Banarasi brocade",
  "Top sustainable fabrics of the future",
  "Future of bio-fabricated leather in 2027",
  "what is the difference between haute couture and pret-a-porter",
  "Sabyasachi",
  "Ikat",
];

export function SearchCommandModal({
  open,
  initialQuery = "",
  onClose,
  onSubmitQuery,
}: SearchCommandModalProps) {
  const [value, setValue] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setValue(initialQuery);
      const t = setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 40);
      return () => clearTimeout(t);
    }
  }, [open, initialQuery]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed.length < 2) return;
    onSubmitQuery(trimmed);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Search ATELIER"
        >
          {/* Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          {/* Command Bar Card */}
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border editorial-border bg-canvas shadow-[0_24px_64px_rgba(0,0,0,0.3)]"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-b editorial-border bg-surface px-4 py-3.5 sm:px-5"
            >
              <Search className="h-5 w-5 shrink-0 text-accent" />
              <input
                ref={inputRef}
                type="search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Ask any fashion question or search designers, crafts, brands..."
                aria-label="Ask any fashion question or search designers, crafts, brands"
                className="flex-1 bg-transparent text-sm sm:text-base text-primary-ink placeholder:text-muted-stone focus:outline-none"
              />
              {value && (
                <button
                  type="button"
                  onClick={() => setValue("")}
                  className="rounded-full p-1 text-muted-stone hover:bg-subtle hover:text-primary-ink cursor-pointer"
                  aria-label="Clear input"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="submit"
                disabled={value.trim().length < 2}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] dark:bg-[#F4F2EE] px-4 py-1.5 text-xs font-medium text-white dark:text-[#0D0D0D] disabled:opacity-40 transition-opacity cursor-pointer"
              >
                <span>Search</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="p-4 sm:p-5">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-stone">
                <Sparkles className="h-3 w-3 text-accent" />
                Ask a Question or Explore a Topic
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      onSubmitQuery(q);
                      onClose();
                    }}
                    className="rounded-full border editorial-border bg-surface px-3.5 py-1.5 text-left text-xs font-medium text-primary-ink hover:border-[#B84A39] dark:hover:border-[#DE6F5B] hover:text-accent transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t editorial-border pt-3 text-[11px] text-muted-stone">
                <span>
                  Searches Atelier Answer, Wikipedia, Live Press &amp; Daily
                  Capsule
                </span>
                <span className="hidden sm:inline font-mono text-[10px]">
                  ESC to close
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
