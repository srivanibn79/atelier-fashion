"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  Cpu,
  ExternalLink,
  History,
  Landmark,
  Radio,
  Sparkles,
  X,
  ZoomIn,
} from "lucide-react";
import type {
  ArchiveApiResponse,
  ArchiveEra,
  Article,
  FutureApiResponse,
  MetArtifact,
  SavedItem,
} from "@/types";
import { ArticleCard } from "./ArticleCard";
import { artifactToSavedItem } from "@/lib/storage";
import { cn } from "@/lib/utils";

type TimelinePhase = "past" | "present" | "future";

const ERAS: ArchiveEra[] = [
  "18th Century",
  "19th Century",
  "1920s",
  "1950s",
  "1990s",
  "Indian Textiles",
];

interface ArchiveTimelineViewProps {
  presentArticles: Article[];
  isSaved: (id: string) => boolean;
  onOpenArticle: (article: Article) => void;
  onToggleSaveArticle: (article: Article) => void;
  onToggleSaveItem: (item: SavedItem) => void;
  onExploreTopic: (query: string) => void;
  onJumpToFeed: () => void;
}

export function ArchiveTimelineView({
  presentArticles,
  isSaved,
  onOpenArticle,
  onToggleSaveArticle,
  onToggleSaveItem,
  onExploreTopic,
  onJumpToFeed,
}: ArchiveTimelineViewProps) {
  const [phase, setPhase] = useState<TimelinePhase>("past");
  const [selectedEra, setSelectedEra] = useState<ArchiveEra>("18th Century");
  const [archiveData, setArchiveData] = useState<ArchiveApiResponse | null>(
    null
  );
  const [archiveLoading, setArchiveLoading] = useState(true);
  const [proxyRetryImgs, setProxyRetryImgs] = useState<Record<number, boolean>>(
    {}
  );
  const [failedArtifactImgs, setFailedArtifactImgs] = useState<
    Record<number, boolean>
  >({});
  const [zoomedArtifact, setZoomedArtifact] = useState<MetArtifact | null>(
    null
  );

  const [futureData, setFutureData] = useState<FutureApiResponse | null>(null);
  const [futureLoading, setFutureLoading] = useState(false);

  // Fetch Met Museum Costume Institute artifacts per era
  useEffect(() => {
    if (phase !== "past") return;
    let cancelled = false;
    setArchiveLoading(true);

    fetch(`/api/archive?era=${encodeURIComponent(selectedEra)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ArchiveApiResponse | null) => {
        if (!cancelled) {
          setArchiveData(data);
          setArchiveLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setArchiveLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [phase, selectedEra]);

  // Fetch Future Fashion-Tech & Sustainability stream when switching to Future
  useEffect(() => {
    if (phase !== "future" || futureData) return;
    let cancelled = false;
    setFutureLoading(true);

    fetch("/api/future")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FutureApiResponse | null) => {
        if (!cancelled) {
          setFutureData(data);
          setFutureLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setFutureLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [phase, futureData]);

  // Close zoomed artifact modal on Escape
  useEffect(() => {
    if (!zoomedArtifact) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedArtifact(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedArtifact]);

  const phases: {
    id: TimelinePhase;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "past",
      label: "Past · Museum Archive",
      subtitle: "The Met Costume Institute",
      icon: Landmark,
    },
    {
      id: "present",
      label: "Present · Industry Pulse",
      subtitle: "12 Live Global & Indian Feeds",
      icon: Radio,
    },
    {
      id: "future",
      label: "Future · Materials & AI",
      subtitle: "Bio-Tech, 3D & 2027 Forecasts",
      icon: Cpu,
    },
  ];

  return (
    <section
      aria-label="Explore Eras and Archives"
      className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-20"
    >
      {/* Header */}
      <div className="border-b editorial-border pb-6">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
          <History className="h-3.5 w-3.5" />
          Past → Present → Future
        </p>
        <h2 className="mt-1 font-serif text-3xl sm:text-5xl font-medium tracking-tight text-primary-ink">
          Explore Eras &amp; Fashion Archives
        </h2>
        <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-muted-stone">
          Trace silhouette, craft, and material innovation across centuries—from
          high-resolution garments inside The Met Costume Institute to live
          industry dispatches and next-generation bio-fabricated textiles.
        </p>

        {/* Past / Present / Future Switcher */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {phases.map((item) => {
            const Icon = item.icon;
            const isActive = phase === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPhase(item.id)}
                className={cn(
                  "relative flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                  isActive
                    ? "border-transparent text-white dark:text-[#0D0D0D]"
                    : "editorial-border bg-surface text-primary-ink hover:border-[#B84A39]/50"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="timeline-phase-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-2xl bg-[#111111] dark:bg-[#F4F2EE]"
                  />
                )}
                <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 dark:bg-black/10">
                  <Icon
                    className={cn(
                      "h-5 w-5",
                      isActive ? "text-[#DE6F5B]" : "text-accent"
                    )}
                  />
                </span>
                <div className="relative z-10 min-w-0">
                  <p className="text-xs sm:text-sm font-semibold tracking-wide">
                    {item.label}
                  </p>
                  <p
                    className={cn(
                      "text-[11px]",
                      isActive
                        ? "text-white/75 dark:text-black/70"
                        : "text-muted-stone"
                    )}
                  >
                    {item.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= PAST: MET MUSEUM COSTUME ARCHIVE ================= */}
      {phase === "past" && (
        <div className="mt-6">
          {/* Era Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {ERAS.map((era) => {
                const isActive = selectedEra === era;
                return (
                  <button
                    key={era}
                    type="button"
                    onClick={() => setSelectedEra(era)}
                    className={cn(
                      "relative shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer",
                      isActive
                        ? "text-white dark:text-[#0D0D0D]"
                        : "border editorial-border bg-surface text-muted-stone hover:text-primary-ink"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="archive-era-pill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#B84A39] dark:bg-[#DE6F5B]"
                      />
                    )}
                    <span className="relative z-10">{era}</span>
                  </button>
                );
              })}
            </div>
            {archiveData && !archiveLoading && (
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted-stone">
                The Met Open Access · {archiveData.totalAvailable.toLocaleString()}{" "}
                archived objects
              </span>
            )}
          </div>

          {/* Museum Grid */}
          {archiveLoading ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border editorial-border bg-surface"
                >
                  <div className="aspect-[3/4] editorial-shimmer" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 w-20 rounded editorial-shimmer" />
                    <div className="h-5 w-4/5 rounded editorial-shimmer" />
                    <div className="h-3 w-2/3 rounded editorial-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {(archiveData?.artifacts || []).map((artifact, idx) => {
                const imgOk =
                  Boolean(artifact.imageUrl) &&
                  !failedArtifactImgs[artifact.objectID];
                const useProxy = Boolean(proxyRetryImgs[artifact.objectID]);
                const resolvedSrc = useProxy
                  ? `/api/image-proxy?url=${encodeURIComponent(artifact.imageUrl)}`
                  : artifact.imageUrl;
                const savedId = `met-${artifact.objectID}`;
                return (
                  <motion.article
                    key={artifact.objectID}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.25) }}
                    className="group flex flex-col overflow-hidden rounded-2xl border editorial-border bg-surface transition-shadow hover:shadow-[0_16px_38px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_16px_38px_rgba(0,0,0,0.45)]"
                  >
                    <div
                      onClick={() => setZoomedArtifact(artifact)}
                      className="relative aspect-[3/4] overflow-hidden bg-subtle cursor-zoom-in"
                    >
                      {imgOk ? (
                        <img
                          src={resolvedSrc}
                          alt={artifact.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => {
                            if (!useProxy) {
                              setProxyRetryImgs((prev) => ({
                                ...prev,
                                [artifact.objectID]: true,
                              }));
                            } else {
                              setFailedArtifactImgs((prev) => ({
                                ...prev,
                                [artifact.objectID]: true,
                              }));
                            }
                          }}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1B1917] via-[#3A322C] to-[#7D5A44] p-5 text-[#F9F8F6]">
                          <span className="text-[10px] uppercase tracking-[0.22em] opacity-75">
                            The Met Archive
                          </span>
                          <div>
                            <p className="font-serif text-2xl italic leading-snug">
                              {artifact.title}
                            </p>
                            <p className="mt-1 text-xs opacity-75">
                              {artifact.objectDate}
                            </p>
                          </div>
                          <span className="text-[10px] uppercase tracking-[0.18em] opacity-70">
                            {artifact.culture}
                          </span>
                        </div>
                      )}

                      <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                        <span className="rounded-full bg-[#111111]/75 px-2.5 py-1 text-[10px] font-medium text-[#F9F8F6] backdrop-blur-md">
                          {artifact.objectDate}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setZoomedArtifact(artifact);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111]/65 text-white backdrop-blur-md hover:bg-[#111111] transition-colors cursor-pointer"
                            aria-label={`Inspect ${artifact.title}`}
                          >
                            <ZoomIn className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSaveItem(artifactToSavedItem(artifact));
                            }}
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer",
                              isSaved(savedId)
                                ? "bg-[#B84A39] text-white"
                                : "bg-[#111111]/65 text-white hover:bg-[#111111]"
                            )}
                            aria-label="Pin museum garment to Moodboard"
                          >
                            {isSaved(savedId) ? (
                              <BookmarkCheck className="h-4 w-4" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <h3 className="font-serif text-xl font-semibold leading-snug text-primary-ink line-clamp-2">
                          {artifact.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            onExploreTopic(
                              artifact.artistDisplayName !==
                                "House / Maker Unknown"
                                ? artifact.artistDisplayName
                                : `${artifact.culture} ${artifact.title}`
                            )
                          }
                          className="mt-1 text-left text-xs font-medium text-accent hover:underline cursor-pointer"
                        >
                          {artifact.artistDisplayName}
                        </button>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-stone line-clamp-2">
                          {artifact.medium}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t editorial-border pt-2.5 text-[10px] uppercase tracking-[0.14em] text-muted-stone">
                        <span className="truncate pr-2">{artifact.culture}</span>
                        <a
                          href={artifact.objectURL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary-ink hover:text-accent"
                        >
                          Met
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= PRESENT: LIVE INDUSTRY PULSE ================= */}
      {phase === "present" && (
        <div className="mt-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border editorial-border bg-surface p-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
                Live Global &amp; Indian Wire
              </p>
              <h3 className="mt-1 font-serif text-2xl font-medium text-primary-ink">
                Today’s Runway, Craft &amp; Design Industry Pulse
              </h3>
              <p className="mt-1 text-xs text-muted-stone">
                Streaming live from Vogue, Business of Fashion, WWD, NYT
                Fashion, Dezeen, Wallpaper*, Vogue India, Homegrown &amp; AD
                India.
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToFeed}
              className="rounded-full bg-[#111111] dark:bg-[#F4F2EE] px-4 py-2 text-xs font-medium text-white dark:text-[#0D0D0D] cursor-pointer"
            >
              Open Full Bento Wire
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {presentArticles.slice(0, 12).map((article, idx) => (
              <ArticleCard
                key={article.id}
                article={article}
                variant="standard"
                isSaved={isSaved(article.id)}
                onOpen={onOpenArticle}
                onToggleSave={onToggleSaveArticle}
                index={idx}
              />
            ))}
          </div>
        </div>
      )}

      {/* ================= FUTURE: BIO-MATERIALS, AI & FORECASTS ================= */}
      {phase === "future" && (
        <div className="mt-6 space-y-8">
          {/* Future Intelligence Signal Cards */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-primary-ink">
                Horizon Signals: Bio-Materials, 3D &amp; 2027 Forecasts
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                {futureData?.generatedBy === "ai"
                  ? "AI Grounded Brief"
                  : "Curated Futurist Lab"}
              </span>
            </div>

            {futureLoading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-2xl border editorial-border bg-surface p-6 space-y-3"
                  >
                    <div className="h-3 w-28 rounded editorial-shimmer" />
                    <div className="h-7 w-3/4 rounded editorial-shimmer" />
                    <div className="h-12 w-full rounded editorial-shimmer" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(futureData?.signals || []).map((signal) => (
                  <article
                    key={signal.id}
                    className="flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#556146]/14 dark:bg-[#92A47A]/20 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#556146] dark:text-[#A4B88B]">
                          {signal.pillar}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-stone">
                          <Clock className="h-3 w-3" />
                          {signal.horizon}
                        </span>
                      </div>
                      <h4 className="mt-3 font-serif text-2xl font-semibold leading-snug text-primary-ink">
                        {signal.title}
                      </h4>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-primary-ink/85">
                        {signal.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t editorial-border pt-3.5">
                      {signal.keyInnovators.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onExploreTopic(tag)}
                          className="rounded-full border editorial-border bg-canvas px-3 py-1 text-[11px] font-medium text-primary-ink hover:border-[#B84A39] hover:text-accent transition-colors cursor-pointer"
                          title={`Ask Atelier about ${tag}`}
                        >
                          {tag} →
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Live Future Press Articles */}
          {futureData && futureData.articles.length > 0 && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-2xl font-medium text-primary-ink">
                  Live Fashion-Tech, Biomaterials &amp; Circularity Wire
                </h3>
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted-stone">
                  Real-Time Dispatches
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {futureData.articles.map((article, idx) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    variant="standard"
                    isSaved={isSaved(article.id)}
                    onOpen={onOpenArticle}
                    onToggleSave={onToggleSaveArticle}
                    index={idx}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= ZOOMABLE MUSEUM ARTIFACT LIGHTBOX ================= */}
      <AnimatePresence>
        {zoomedArtifact && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={zoomedArtifact.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setZoomedArtifact(null)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border editorial-border bg-canvas shadow-2xl md:grid-cols-12"
            >
              <div className="relative flex items-center justify-center bg-[#101010] md:col-span-7 max-h-[55vh] md:max-h-[85vh] overflow-hidden">
                {zoomedArtifact.highResImageUrl || zoomedArtifact.imageUrl ? (
                  <img
                    src={
                      zoomedArtifact.highResImageUrl || zoomedArtifact.imageUrl
                    }
                    alt={zoomedArtifact.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="p-10 text-center text-[#F9F8F6]">
                    <p className="font-serif text-3xl italic">
                      {zoomedArtifact.title}
                    </p>
                    <p className="mt-2 text-xs opacity-70">
                      Image rights managed by The Metropolitan Museum of Art
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between overflow-y-auto p-6 md:col-span-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
                      {zoomedArtifact.department}
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomedArtifact(null)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border editorial-border bg-surface text-muted-stone hover:text-primary-ink cursor-pointer"
                      aria-label="Close artifact preview"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="mt-3 font-serif text-3xl font-semibold leading-tight text-primary-ink">
                    {zoomedArtifact.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-muted-stone">
                    {zoomedArtifact.objectDate}
                  </p>

                  <dl className="mt-5 space-y-3 text-xs">
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-stone">
                        Designer / House
                      </dt>
                      <dd className="mt-0.5 text-primary-ink">
                        {zoomedArtifact.artistDisplayName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-stone">
                        Culture &amp; Origin
                      </dt>
                      <dd className="mt-0.5 text-primary-ink">
                        {zoomedArtifact.culture}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-stone">
                        Medium &amp; Materials
                      </dt>
                      <dd className="mt-0.5 text-primary-ink leading-relaxed">
                        {zoomedArtifact.medium}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-stone">
                        Classification
                      </dt>
                      <dd className="mt-0.5 text-primary-ink">
                        {zoomedArtifact.classification}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2 border-t editorial-border pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleSaveItem(artifactToSavedItem(zoomedArtifact))
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border editorial-border bg-surface px-4 py-2 text-xs font-medium text-primary-ink hover:border-[#B84A39] cursor-pointer"
                  >
                    {isSaved(`met-${zoomedArtifact.objectID}`) ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5 text-accent" />
                        Pinned
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" />
                        Pin to Moodboard
                      </>
                    )}
                  </button>
                  <a
                    href={zoomedArtifact.objectURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#B84A39] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9E3D2E] transition-colors"
                  >
                    The Met Record
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
