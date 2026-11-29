"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  ExternalLink,
  PenLine,
  Tag,
  X,
  BookMarked,
} from "lucide-react";
import type { Article } from "@/types";
import { cn, formatEditorialDate } from "@/lib/utils";

interface ArticleModalProps {
  article: Article | null;
  onClose: () => void;
  isSaved: boolean;
  isReadLater: boolean;
  existingNote: string;
  onToggleSave: (article: Article) => void;
  onToggleReadLater: (article: Article) => void;
  onSaveNote: (article: Article, note: string) => void;
}

export function ArticleModal({
  article,
  onClose,
  isSaved,
  isReadLater,
  existingNote,
  onToggleSave,
  onToggleReadLater,
  onSaveNote,
}: ArticleModalProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setNoteDraft(existingNote || "");
    setNoteSavedToast(false);
  }, [article?.id, existingNote]);

  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [article, onClose]);

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!article) return;
    onSaveNote(article, noteDraft.trim());
    setNoteSavedToast(true);
    setTimeout(() => setNoteSavedToast(false), 1800);
  };

  return (
    <AnimatePresence>
      {article && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          {/* Slide-over Editorial Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col bg-canvas shadow-2xl border-l editorial-border overflow-hidden"
          >
            {/* Sticky Drawer Top Bar */}
            <div className="flex items-center justify-between border-b editorial-border px-5 py-4 bg-canvas/95 backdrop-blur-md">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-stone">
                <span className="font-semibold text-accent">
                  {article.category}
                </span>
                <span>·</span>
                <span>{article.source}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleReadLater(article)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    isReadLater
                      ? "border-[#556146] bg-[#556146] text-white"
                      : "editorial-border bg-surface text-muted-stone hover:text-primary-ink"
                  )}
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {isReadLater ? "In Read Later" : "Read Later"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(article)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    isSaved
                      ? "border-[#B84A39] bg-[#B84A39] text-white"
                      : "editorial-border bg-surface text-muted-stone hover:text-primary-ink"
                  )}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-3.5 w-3.5" />
                  ) : (
                    <Bookmark className="h-3.5 w-3.5" />
                  )}
                  <span>{isSaved ? "Pinned" : "Pin"}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 flex h-8 w-8 items-center justify-center rounded-full border editorial-border bg-surface text-muted-stone hover:text-primary-ink transition-colors cursor-pointer"
                  aria-label="Close reader"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Article Content */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              {article.imageUrl && !imgFailed ? (
                <div className="overflow-hidden rounded-2xl border editorial-border bg-subtle aspect-[16/10]">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="rounded-2xl bg-gradient-to-br from-[#1C1B1A] via-[#3A352F] to-[#B84A39] p-6 text-[#F9F8F6]">
                  <p className="text-[10px] uppercase tracking-[0.22em] opacity-75">
                    {article.sourceGroup}
                  </p>
                  <p className="mt-2 font-serif text-3xl italic">
                    {article.source}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-muted-stone">
                <span>{formatEditorialDate(article.publishedAt)}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {article.readingTimeMinutes} min read
                </span>
                {article.author && (
                  <>
                    <span>·</span>
                    <span>By {article.author}</span>
                  </>
                )}
              </div>

              <h2
                id="reader-drawer-title"
                className="mt-3 font-serif text-3xl sm:text-4xl font-semibold leading-[1.14] tracking-tight text-primary-ink"
              >
                {article.title}
              </h2>

              <p className="mt-5 text-sm sm:text-base leading-[1.78] text-primary-ink/90">
                {article.summary}
              </p>

              {/* Key Tags */}
              {article.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <Tag className="h-3.5 w-3.5 text-muted-stone" />
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border editorial-border bg-surface px-3 py-1 text-[11px] font-medium text-muted-stone"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Portfolio / Moodboard Note Box */}
              <form
                onSubmit={handleNoteSubmit}
                className="mt-8 rounded-2xl border editorial-border bg-surface p-4"
              >
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="drawer-moodboard-note"
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent"
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    My Atelier Note
                  </label>
                  {noteSavedToast && (
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      Saved to Moodboard
                    </span>
                  )}
                </div>
                <textarea
                  id="drawer-moodboard-note"
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Save silhouettes, color stories, and industry insights for your next collection..."
                  className="mt-2.5 w-full resize-none rounded-xl border editorial-border bg-canvas px-3 py-2 text-xs sm:text-sm text-primary-ink placeholder:text-muted-stone focus:border-[#B84A39] focus:outline-none"
                />
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[11px] text-muted-stone">
                    Automatically pins this dispatch to My Atelier.
                  </span>
                  <button
                    type="submit"
                    className="rounded-full bg-[#111111] dark:bg-[#F4F2EE] px-4 py-1.5 text-xs font-medium text-white dark:text-[#0D0D0D] hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Save Note
                  </button>
                </div>
              </form>
            </div>

            {/* Footer CTA */}
            <div className="border-t editorial-border bg-surface px-5 py-4 sm:px-7 flex items-center justify-between gap-3">
              <div className="text-xs text-muted-stone">
                Full editorial hosted on{" "}
                <span className="font-medium text-primary-ink">
                  {article.source}
                </span>
              </div>
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#B84A39] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#9E3D2E] transition-colors shrink-0"
              >
                <span>Read Full Story</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
