"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Layers,
  Loader2,
  Palette,
  PenTool,
  RotateCw,
  Shuffle,
  Sparkles,
} from "lucide-react";
import {
  DAILY_COLOR_PROMPTS,
  DESIGNER_SPOTLIGHTS,
  FASHION_TERMS,
  INDIAN_CRAFTS,
} from "@/data/niftCapsuleData";
import {
  craftToSavedItem,
  designerToSavedItem,
  paletteToSavedItem,
  termToSavedItem,
} from "@/lib/storage";
import { cn, getDayOfYearIndex } from "@/lib/utils";
import type {
  DailyCapsuleBundle,
  DailyColorPromptCard,
  DesignerSpotlightCard,
  FashionTermCard,
  IndianCraftCard,
  SavedItem,
} from "@/types";

interface NiftDailyCapsuleProps {
  isSaved: (id: string) => boolean;
  onToggleSave: (item: SavedItem) => void;
  onExploreTopic?: (query: string) => void;
  expandedMode?: boolean;
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function NiftDailyCapsule({
  isSaved,
  onToggleSave,
  onExploreTopic,
  expandedMode = false,
}: NiftDailyCapsuleProps) {
  const initialIdx = getDayOfYearIndex(INDIAN_CRAFTS.length);

  // Instant SSR-safe initial cards; hydrated/upgraded dynamically via /api/capsule
  const [craft, setCraft] = useState<IndianCraftCard>(
    () => INDIAN_CRAFTS[initialIdx % INDIAN_CRAFTS.length]
  );
  const [designer, setDesigner] = useState<DesignerSpotlightCard>(
    () => DESIGNER_SPOTLIGHTS[initialIdx % DESIGNER_SPOTLIGHTS.length]
  );
  const [term, setTerm] = useState<FashionTermCard>(
    () => FASHION_TERMS[initialIdx % FASHION_TERMS.length]
  );
  const [palette, setPalette] = useState<DailyColorPromptCard>(
    () => DAILY_COLOR_PROMPTS[initialIdx % DAILY_COLOR_PROMPTS.length]
  );

  const [craftIdx, setCraftIdx] = useState(initialIdx % INDIAN_CRAFTS.length);
  const [designerIdx, setDesignerIdx] = useState(
    initialIdx % DESIGNER_SPOTLIGHTS.length
  );
  const [termIdx, setTermIdx] = useState(initialIdx % FASHION_TERMS.length);
  const [paletteIdx, setPaletteIdx] = useState(
    initialIdx % DAILY_COLOR_PROMPTS.length
  );

  const [generatedBy, setGeneratedBy] = useState<"ai" | "archive">("archive");
  const [editionCount, setEditionCount] = useState(1);
  const [shuffling, setShuffling] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const applyBundle = useCallback((bundle: DailyCapsuleBundle) => {
    setCraft(bundle.craft);
    setDesigner(bundle.designer);
    setTerm(bundle.term);
    setPalette(bundle.palette);
    setGeneratedBy(bundle.generatedBy);
    setFlipped(false);
  }, []);

  // Load today's cached capsule from localStorage or fetch from /api/capsule
  useEffect(() => {
    const todayKey = getTodayDateKey();
    const storageKey = `atelier.capsule.v1.${todayKey}`;

    try {
      const cachedRaw = window.localStorage.getItem(storageKey);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as DailyCapsuleBundle;
        if (parsed?.craft && parsed?.designer && parsed?.term && parsed?.palette) {
          applyBundle(parsed);
          return;
        }
      }
    } catch {
      // Ignore storage error
    }

    let cancelled = false;
    fetch(`/api/capsule?date=${encodeURIComponent(todayKey)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((bundle: DailyCapsuleBundle | null) => {
        if (!cancelled && bundle?.craft) {
          applyBundle(bundle);
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(bundle));
          } catch {
            // Ignore quota errors
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [applyBundle]);

  // Infinite shuffle via /api/capsule?date=...&refresh=<seed>
  const handleExploreNewCapsule = async () => {
    setShuffling(true);
    const todayKey = getTodayDateKey();
    const seed = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      const res = await fetch(
        `/api/capsule?date=${encodeURIComponent(todayKey)}&refresh=${encodeURIComponent(seed)}`
      );
      if (res.ok) {
        const bundle: DailyCapsuleBundle = await res.json();
        applyBundle(bundle);
        setEditionCount((c) => c + 1);
      }
    } catch {
      // Graceful local shuffle fallback
      const nextC = (craftIdx + 1) % INDIAN_CRAFTS.length;
      const nextD = (designerIdx + 3) % DESIGNER_SPOTLIGHTS.length;
      const nextT = (termIdx + 5) % FASHION_TERMS.length;
      const nextP = (paletteIdx + 2) % DAILY_COLOR_PROMPTS.length;
      setCraftIdx(nextC);
      setDesignerIdx(nextD);
      setTermIdx(nextT);
      setPaletteIdx(nextP);
      setCraft(INDIAN_CRAFTS[nextC]);
      setDesigner(DESIGNER_SPOTLIGHTS[nextD]);
      setTerm(FASHION_TERMS[nextT]);
      setPalette(DAILY_COLOR_PROMPTS[nextP]);
      setFlipped(false);
    } finally {
      setShuffling(false);
    }
  };

  const stepCraft = (delta: number) => {
    const next = (craftIdx + delta + INDIAN_CRAFTS.length) % INDIAN_CRAFTS.length;
    setCraftIdx(next);
    setCraft(INDIAN_CRAFTS[next]);
  };

  const stepDesigner = (delta: number) => {
    const next =
      (designerIdx + delta + DESIGNER_SPOTLIGHTS.length) %
      DESIGNER_SPOTLIGHTS.length;
    setDesignerIdx(next);
    setDesigner(DESIGNER_SPOTLIGHTS[next]);
  };

  const stepTerm = (delta: number) => {
    const next = (termIdx + delta + FASHION_TERMS.length) % FASHION_TERMS.length;
    setTermIdx(next);
    setTerm(FASHION_TERMS[next]);
    setFlipped(false);
  };

  const stepPalette = (delta: number) => {
    const next =
      (paletteIdx + delta + DAILY_COLOR_PROMPTS.length) %
      DAILY_COLOR_PROMPTS.length;
    setPaletteIdx(next);
    setPalette(DAILY_COLOR_PROMPTS[next]);
  };

  const handleCopyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex((prev) => (prev === hex ? null : prev)), 1400);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  return (
    <section
      aria-label="The Daily Capsule"
      className="mx-auto max-w-7xl px-4 sm:px-6 pt-7 pb-6 md:pt-10 md:pb-8"
    >
      {/* Section Heading + Infinite Capsule Generator */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b editorial-border pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-accent font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            The Daily Capsule ·{" "}
            {generatedBy === "ai" ? "AI Infinite Edition" : "Infinite Archive"}
          </p>
          <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-primary-ink">
            {expandedMode
              ? "Infinite Studio Capsule & Visual Lexicon"
              : "Today’s Craft, Design & Studio Briefing"}
          </h2>
          <p className="mt-1 max-w-xl text-xs sm:text-sm text-muted-stone leading-relaxed">
            An infinite daily stream spanning ancient Indian &amp; global
            textiles, pioneering houses, bio-materials, lexicon flashcards, and
            colour briefs.
          </p>
        </div>

        {/* Infinite Explore New Capsule Button */}
        <div className="flex items-center gap-2 self-start sm:self-end">
          <button
            type="button"
            onClick={handleExploreNewCapsule}
            disabled={shuffling}
            className="inline-flex items-center gap-2 rounded-full bg-[#111111] dark:bg-[#F4F2EE] px-4 py-2 text-xs font-medium text-white dark:text-[#0D0D0D] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            {shuffling ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Shuffle className="h-3.5 w-3.5" />
            )}
            <span>
              {shuffling ? "Generating Capsule..." : "Explore New Capsule"}
            </span>
          </button>
          {editionCount > 1 && (
            <span className="rounded-full border editorial-border bg-surface px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-stone">
              Edit #{editionCount}
            </span>
          )}
        </div>
      </div>

      {/* 4-Card Capsule Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
      >
        {/* 1. Craft & Textile Archive */}
        <motion.article
          variants={cardVariants}
          className="group relative flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-5 transition-shadow hover:shadow-[0_12px_32px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                <Layers className="h-3 w-3" />
                Textile Archive
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => stepCraft(-1)}
                  className="rounded-full p-1 text-muted-stone hover:bg-subtle hover:text-primary-ink transition-colors cursor-pointer"
                  aria-label="Previous craft"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepCraft(1)}
                  className="rounded-full p-1 text-muted-stone hover:bg-subtle hover:text-primary-ink transition-colors cursor-pointer"
                  aria-label="Next craft"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(craftToSavedItem(craft))}
                  className={cn(
                    "rounded-full p-1.5 transition-colors cursor-pointer",
                    isSaved(craft.id)
                      ? "bg-[#B84A39]/15 text-accent"
                      : "text-muted-stone hover:bg-subtle hover:text-primary-ink"
                  )}
                  aria-label={
                    isSaved(craft.id)
                      ? "Remove craft from Moodboard"
                      : "Save craft to Moodboard"
                  }
                >
                  {isSaved(craft.id) ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2">
              <button
                type="button"
                onClick={() => onExploreTopic?.(craft.name)}
                className="text-left font-serif text-2xl font-semibold leading-tight text-primary-ink hover:text-accent transition-colors cursor-pointer"
                title="Click to deep-search this textile"
              >
                {craft.name}
              </button>
              {craft.giTagged && (
                <span className="shrink-0 rounded-full border editorial-border bg-subtle px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-stone">
                  GI Tag
                </span>
              )}
            </div>

            <p className="mt-1 text-xs font-medium text-muted-stone">
              {craft.originState} ·{" "}
              <span className="opacity-85">{craft.region}</span>
            </p>

            <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full">
              {craft.palette.map((hex) => (
                <span
                  key={hex}
                  style={{ backgroundColor: hex }}
                  className="flex-1"
                />
              ))}
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-primary-ink/85">
              {craft.technique}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {craft.keyMotifs.map((motif) => (
                <span
                  key={motif}
                  className="rounded-md bg-subtle px-2 py-0.5 text-[10px] font-medium text-muted-stone"
                >
                  {motif}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border editorial-border bg-canvas/80 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
              Atelier Craft Note · {craft.era}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-stone">
              {craft.niftTip}
            </p>
          </div>
        </motion.article>

        {/* 2. Designer / House Spotlight */}
        <motion.article
          variants={cardVariants}
          className="group relative flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-5 transition-shadow hover:shadow-[0_12px_32px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#556146] dark:text-[#9AB082]">
                <Award className="h-3 w-3" />
                House Spotlight
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => stepDesigner(-1)}
                  className="rounded-full p-1 text-muted-stone hover:bg-subtle hover:text-primary-ink transition-colors cursor-pointer"
                  aria-label="Previous designer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepDesigner(1)}
                  className="rounded-full p-1 text-muted-stone hover:bg-subtle hover:text-primary-ink transition-colors cursor-pointer"
                  aria-label="Next designer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(designerToSavedItem(designer))}
                  className={cn(
                    "rounded-full p-1.5 transition-colors cursor-pointer",
                    isSaved(designer.id)
                      ? "bg-[#B84A39]/15 text-accent"
                      : "text-muted-stone hover:bg-subtle hover:text-primary-ink"
                  )}
                  aria-label={
                    isSaved(designer.id)
                      ? "Remove designer from Moodboard"
                      : "Save designer to Moodboard"
                  }
                >
                  {isSaved(designer.id) ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div
                style={{ backgroundColor: designer.accentHex }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-serif text-lg font-semibold text-[#F9F8F6] shadow-inner"
              >
                {designer.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onExploreTopic?.(designer.name)}
                  className="text-left font-serif text-2xl font-semibold leading-tight text-primary-ink hover:text-accent transition-colors cursor-pointer"
                  title="Click to deep-search this designer"
                >
                  {designer.name}
                </button>
                <p className="text-[11px] font-medium text-muted-stone">
                  {designer.label} · {designer.origin}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-xs leading-relaxed">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-stone">
                  Signature Style
                </span>
                <p className="mt-0.5 text-primary-ink/85">
                  {designer.signatureStyle}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-stone">
                  Milestone
                </span>
                <p className="mt-0.5 text-primary-ink/80">{designer.milestone}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border editorial-border bg-canvas/80 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#556146] dark:text-[#9AB082]">
              Studio Insight
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-stone">
              {designer.niftNote}
            </p>
          </div>
        </motion.article>

        {/* 3. Interactive 3D Flip Fashion & Industry Lexicon Flashcard */}
        <motion.div
          variants={cardVariants}
          className="perspective-1200 relative min-h-[370px] flex flex-col"
        >
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{
              duration: 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              transformStyle: "preserve-3d",
              WebkitTransformStyle: "preserve-3d",
            }}
            className="preserve-3d relative flex-1 w-full cursor-pointer select-none"
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label={`Fashion term flashcard: ${term.term}. Tap to flip.`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
          >
            {/* Front Face */}
            <div
              style={{
                transform: "rotateY(0deg) translateZ(1px)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
              className={cn(
                "backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#111111]/15 dark:border-white/12 bg-[#141413] dark:bg-[#1B1A18] p-5 text-[#F4F2EE] shadow-[0_12px_32px_rgba(0,0,0,0.14)]",
                flipped ? "pointer-events-none" : "pointer-events-auto"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DE6F5B]">
                  <RotateCw className="h-3 w-3" />
                  3D Lexicon
                </span>
                <div
                  className="flex items-center gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => stepTerm(-1)}
                    className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    aria-label="Previous term"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepTerm(1)}
                    className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    aria-label="Next term"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(termToSavedItem(term))}
                    className={cn(
                      "rounded-full p-1.5 transition-colors cursor-pointer",
                      isSaved(term.id)
                        ? "bg-[#DE6F5B]/20 text-[#DE6F5B]"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    )}
                    aria-label="Save flashcard to Moodboard"
                  >
                    {isSaved(term.id) ? (
                      <BookmarkCheck className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="my-auto py-4 text-center">
                <span className="inline-block rounded-full border border-white/18 px-3 py-0.5 text-[10px] uppercase tracking-[0.18em] text-white/75">
                  {term.category}
                </span>
                <h3 className="mt-4 font-serif text-4xl font-medium italic tracking-wide text-[#F9F8F6]">
                  {term.term}
                </h3>
                {term.pronunciation && (
                  <p className="mt-2 font-mono text-xs text-white/65">
                    {term.pronunciation}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-white/55">
                  Origin: {term.originLanguage}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-white/12 pt-3 text-[11px] text-white/70">
                <span>
                  {generatedBy === "ai" ? "AI Curated" : `Archive #${termIdx + 1}`}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#EDA89B]">
                  Tap to flip
                  <RotateCw className="h-3 w-3" />
                </span>
              </div>
            </div>

            {/* Back Face */}
            <div
              style={{
                transform: "rotateY(180deg) translateZ(1px)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
              className={cn(
                "backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-5 shadow-[0_12px_32px_rgba(0,0,0,0.08)]",
                flipped ? "pointer-events-auto" : "pointer-events-none"
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                    Definition · {term.term}
                  </span>
                  <span className="text-[10px] text-muted-stone inline-flex items-center gap-1">
                    <RotateCw className="h-3 w-3" />
                    Flip back
                  </span>
                </div>

                <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-primary-ink">
                  {term.definition}
                </p>

                <div className="mt-3.5 border-l-2 border-[#B84A39] dark:border-[#DE6F5B] pl-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-stone">
                    Industry Reference
                  </p>
                  <p className="mt-0.5 text-xs text-primary-ink/85">
                    {term.example}
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-xl border editorial-border bg-canvas/80 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                  Studio Application
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-stone">
                  {term.catTip}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* 4. Color Story & Daily Creative Brief */}
        <motion.article
          variants={cardVariants}
          className="group relative flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-5 transition-shadow hover:shadow-[0_12px_32px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                <Palette className="h-3 w-3" />
                Color Story
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => stepPalette(-1)}
                  className="rounded-full p-1 text-muted-stone hover:bg-subtle hover:text-primary-ink transition-colors cursor-pointer"
                  aria-label="Previous color palette"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepPalette(1)}
                  className="rounded-full p-1 text-muted-stone hover:bg-subtle hover:text-primary-ink transition-colors cursor-pointer"
                  aria-label="Next color palette"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(paletteToSavedItem(palette))}
                  className={cn(
                    "rounded-full p-1.5 transition-colors cursor-pointer",
                    isSaved(palette.id)
                      ? "bg-[#B84A39]/15 text-accent"
                      : "text-muted-stone hover:bg-subtle hover:text-primary-ink"
                  )}
                  aria-label="Save color palette to Moodboard"
                >
                  {isSaved(palette.id) ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-semibold leading-tight text-primary-ink">
              {palette.title}
            </h3>
            <p className="mt-0.5 text-[11px] text-muted-stone">
              {palette.seasonMood}
            </p>

            {/* Interactive Swatches */}
            <div className="mt-3.5 grid grid-cols-4 gap-2">
              {palette.swatches.map((swatch) => {
                const isCopied = copiedHex === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => handleCopyHex(swatch.hex)}
                    className="group/swatch flex flex-col items-start text-left cursor-pointer"
                    title={`Copy ${swatch.name} (${swatch.hex})`}
                  >
                    <div
                      style={{ backgroundColor: swatch.hex }}
                      className="relative flex h-12 w-full items-center justify-center rounded-xl border border-black/10 dark:border-white/15 transition-transform group-hover/swatch:scale-[1.04]"
                    >
                      <span
                        className={cn(
                          "transition-opacity rounded-full bg-black/55 p-1 text-white",
                          isCopied
                            ? "opacity-100"
                            : "opacity-0 group-hover/swatch:opacity-100"
                        )}
                      >
                        {isCopied ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </span>
                    </div>
                    <span className="mt-1.5 font-mono text-[10px] font-medium text-primary-ink">
                      {isCopied ? "Copied" : swatch.hex}
                    </span>
                    <span className="truncate w-full text-[9px] text-muted-stone">
                      {swatch.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-xl border editorial-border bg-canvas/80 p-3">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.15em] text-accent">
              <span className="inline-flex items-center gap-1">
                <PenTool className="h-3 w-3" />
                Daily Creative Brief
              </span>
              <span className="text-muted-stone">
                {palette.timeLimitMinutes} min
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-primary-ink/90">
              “{palette.sketchPrompt}”
            </p>
            <p className="mt-1.5 text-[10px] text-muted-stone">
              Medium: {palette.mediumSuggestion}
            </p>
          </div>
        </motion.article>
      </motion.div>

      {/* Curated Core Library Index when viewing the dedicated Daily Capsule / Studio tab */}
      {expandedMode && (
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border editorial-border bg-surface p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              Core Textile Reference
            </p>
            <h3 className="mt-1 font-serif text-2xl font-medium text-primary-ink">
              Indian Heritage Craft Deck ({INDIAN_CRAFTS.length} Crafts)
            </h3>
            <div className="mt-4 grid max-h-[380px] overflow-y-auto pr-1 grid-cols-1 sm:grid-cols-2 gap-2.5">
              {INDIAN_CRAFTS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCraftIdx(idx);
                    setCraft(item);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-3 text-left transition-colors cursor-pointer",
                    craft.id === item.id
                      ? "border-[#B84A39] dark:border-[#DE6F5B] bg-[#B84A39]/8"
                      : "editorial-border hover:bg-subtle"
                  )}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-sm font-medium text-primary-ink">
                      {idx + 1}. {item.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-stone">
                      {item.originState}
                    </p>
                  </div>
                  <div className="flex shrink-0 -space-x-1">
                    {item.palette.slice(0, 3).map((hex) => (
                      <span
                        key={hex}
                        style={{ backgroundColor: hex }}
                        className="h-3.5 w-3.5 rounded-full border border-white dark:border-black"
                      />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border editorial-border bg-surface p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#556146] dark:text-[#9AB082]">
              Iconic Houses &amp; Visionaries
            </p>
            <h3 className="mt-1 font-serif text-2xl font-medium text-primary-ink">
              Indian &amp; Global Designers ({DESIGNER_SPOTLIGHTS.length})
            </h3>
            <div className="mt-4 grid max-h-[380px] overflow-y-auto pr-1 grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DESIGNER_SPOTLIGHTS.map((d, idx) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDesignerIdx(idx);
                    setDesigner(d);
                  }}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer",
                    designer.id === d.id
                      ? "border-[#111111] dark:border-[#F4F2EE] bg-subtle"
                      : "editorial-border hover:bg-subtle"
                  )}
                >
                  <span
                    style={{ backgroundColor: d.accentHex }}
                    className="h-3 w-3 shrink-0 rounded-full"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-primary-ink">
                      {idx + 1}. {d.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-stone">
                      {d.label}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border editorial-border bg-surface p-6 lg:col-span-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              Visual Lexicon Deck
            </p>
            <h3 className="mt-1 font-serif text-2xl font-medium text-primary-ink">
              Fashion &amp; Design Flashcards ({FASHION_TERMS.length} Terms)
            </h3>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {FASHION_TERMS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTermIdx(idx);
                    setTerm(t);
                    setFlipped(false);
                  }}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors cursor-pointer",
                    term.id === t.id
                      ? "border-[#111111] dark:border-[#F4F2EE] bg-subtle"
                      : "editorial-border hover:bg-subtle"
                  )}
                >
                  <p className="font-serif text-base font-semibold italic text-primary-ink truncate">
                    {t.term}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-muted-stone">
                    {t.category}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
