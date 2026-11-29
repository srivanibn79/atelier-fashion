"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ExternalLink,
  History,
  Image as ImageIcon,
  Landmark,
  Layers,
  Palette,
  Search,
  Sparkles,
  X,
  ZoomIn,
} from "lucide-react";
import type {
  Article,
  SavedItem,
  SearchApiResponse,
  SearchImage,
} from "@/types";
import { ArticleCard } from "./ArticleCard";
import {
  artifactToSavedItem,
  craftToSavedItem,
  designerToSavedItem,
  paletteToSavedItem,
  searchImageToSavedItem,
  termToSavedItem,
} from "@/lib/storage";
import { cn } from "@/lib/utils";

interface SearchResultsPanelProps {
  query: string;
  loading: boolean;
  result: SearchApiResponse | null;
  matchingHomeArticles: Article[];
  isSaved: (id: string) => boolean;
  onOpenArticle: (article: Article) => void;
  onToggleSaveArticle: (article: Article) => void;
  onToggleSaveCapsule: (item: SavedItem) => void;
  onSearchTopic: (topic: string) => void;
  onClearSearch: () => void;
}

export function SearchResultsPanel({
  query,
  loading,
  result,
  matchingHomeArticles,
  isSaved,
  onOpenArticle,
  onToggleSaveArticle,
  onToggleSaveCapsule,
  onSearchTopic,
  onClearSearch,
}: SearchResultsPanelProps) {
  const [answerImgFailed, setAnswerImgFailed] = useState(false);
  const [failedGalleryImgs, setFailedGalleryImgs] = useState<
    Record<string, boolean>
  >({});
  const [failedMetImgs, setFailedMetImgs] = useState<Record<number, boolean>>(
    {}
  );
  const [zoomedImage, setZoomedImage] = useState<SearchImage | null>(null);

  const heroThumbnail =
    result?.atelierAnswer?.thumbnailUrl || result?.spotlight?.thumbnailUrl;

  useEffect(() => {
    setAnswerImgFailed(false);
    setFailedGalleryImgs({});
  }, [result?.query, heroThumbnail]);

  useEffect(() => {
    if (!zoomedImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedImage(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedImage]);

  const cleanQuery = result?.cleanQuery || query;
  const googleImagesUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(
    cleanQuery
  )}`;

  const liveArticles = result?.articles || [];
  const seenKeys = new Set(
    liveArticles.map((a) =>
      a.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 50)
    )
  );
  const uniqueHomeMatches = matchingHomeArticles.filter((a) => {
    const k = a.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 50);
    return !seenKeys.has(k);
  });

  const combinedArticles = [...liveArticles, ...uniqueHomeMatches];
  const visibleImages = (result?.images || []).filter(
    (img) => !failedGalleryImgs[img.id]
  );
  const museumArtifacts = result?.museumArtifacts || [];
  const capsule = result?.niftMatches;
  const hasCapsuleMatches = Boolean(
    capsule &&
      (capsule.designers.length > 0 ||
        capsule.crafts.length > 0 ||
        capsule.terms.length > 0 ||
        capsule.palettes.length > 0)
  );

  const answerCard = result?.atelierAnswer
    ? {
        badge: "Atelier Answer",
        sourceLabel: result.atelierAnswer.sourceLabel,
        title: result.atelierAnswer.title,
        body: result.atelierAnswer.answer,
        timeline: result.atelierAnswer.timeline,
        highlights: result.atelierAnswer.highlights,
        citations: result.atelierAnswer.citations || [],
        thumbnailUrl: result.atelierAnswer.thumbnailUrl,
        referenceUrl: result.atelierAnswer.referenceUrl,
        referenceLabel:
          result.atelierAnswer.referenceLabel || "Read full reference",
      }
    : result?.spotlight
      ? {
          badge: "Atelier Spotlight",
          sourceLabel: result.spotlight.description || "Wikipedia Reference",
          title: result.spotlight.title,
          body: result.spotlight.extract,
          timeline: undefined,
          highlights: [result.spotlight.title],
          citations: [
            {
              title: `${result.spotlight.title} — Wikipedia`,
              url: result.spotlight.pageUrl,
              domain: "en.wikipedia.org",
            },
          ],
          thumbnailUrl: result.spotlight.thumbnailUrl,
          referenceUrl: result.spotlight.pageUrl,
          referenceLabel: "Read full profile",
        }
      : null;

  const hasAnswer = Boolean(answerCard);
  const isVisualQuery = Boolean(result?.isVisualQuery);

  const visualGallerySection = visibleImages.length > 0 && (
    <section aria-label="Visual Archive and Reference Gallery">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="inline-flex items-center gap-2 font-serif text-2xl sm:text-3xl font-medium text-primary-ink">
            <ImageIcon className="h-5 w-5 text-accent" />
            Visual Archive &amp; Reference Gallery ({visibleImages.length})
          </h3>
          <p className="mt-0.5 text-xs text-muted-stone">
            Open-access editorial photography &amp; archival visuals from
            Openverse, Wikimedia Commons, and The Met · Click any frame to zoom.
          </p>
        </div>
        <a
          href={googleImagesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border editorial-border bg-surface px-3.5 py-1.5 text-xs font-medium text-primary-ink hover:border-[#B84A39] hover:text-accent transition-colors"
        >
          <span>More on Google Images</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div
        className={cn(
          "grid gap-3.5",
          isVisualQuery
            ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
            : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
        )}
      >
        {visibleImages.map((img, idx) => {
          const saved = isSaved(img.id);
          return (
            <motion.figure
              key={img.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-2xl border editorial-border bg-surface",
                isVisualQuery && idx === 0 && "sm:col-span-2 sm:row-span-2"
              )}
            >
              <div
                onClick={() => setZoomedImage(img)}
                className={cn(
                  "relative w-full overflow-hidden bg-subtle cursor-zoom-in",
                  isVisualQuery && idx === 0
                    ? "aspect-[4/3] sm:h-full sm:aspect-auto min-h-[240px]"
                    : "aspect-[4/5]"
                )}
              >
                <img
                  src={img.thumbnailUrl}
                  alt={img.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedGalleryImgs((prev) => ({
                      ...prev,
                      [img.id]: true,
                    }))
                  }
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />

                {/* Top Overlay Controls */}
                <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
                  <span className="truncate rounded-full bg-[#111111]/72 px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[#F9F8F6] backdrop-blur-md">
                    {img.sourceName}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoomedImage(img);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111]/65 text-white backdrop-blur-md hover:bg-[#111111] transition-colors cursor-pointer"
                      aria-label={`Zoom ${img.title}`}
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSaveCapsule(searchImageToSavedItem(img));
                      }}
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer",
                        saved
                          ? "bg-[#B84A39] text-white"
                          : "bg-[#111111]/65 text-white hover:bg-[#111111]"
                      )}
                      aria-label={
                        saved
                          ? "Remove image from Moodboard"
                          : "Save image to Moodboard"
                      }
                      title="Save to Moodboard"
                    >
                      {saved ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <figcaption className="flex items-center justify-between gap-2 p-2.5 text-[11px]">
                <p className="truncate font-medium text-primary-ink">
                  {img.title}
                </p>
                <a
                  href={img.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-muted-stone hover:text-accent"
                  aria-label="Open original image source"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              </figcaption>
            </motion.figure>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="mt-6 space-y-8">
      {/* Live Search Status Banner + View on Google Images escape hatch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border editorial-border bg-surface px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm">
          <span className="inline-flex h-2 w-2 rounded-full bg-[#B84A39] dark:bg-[#DE6F5B]" />
          <span className="text-muted-stone">
            {loading ? (
              <>
                Researching{" "}
                <strong className="text-primary-ink">“{query}”</strong> across
                AI Context, Visual Galleries, Archives &amp; Live Press…
              </>
            ) : (
              <>
                Ask Atelier results for{" "}
                <strong className="text-primary-ink">“{query}”</strong> ·{" "}
                {visibleImages.length > 0
                  ? `${visibleImages.length} visuals · `
                  : ""}
                {combinedArticles.length} stories
                {hasAnswer ? " · Atelier Answer" : ""}
              </>
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={googleImagesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border editorial-border bg-canvas px-3.5 py-1.5 text-xs font-medium text-primary-ink hover:border-[#B84A39] hover:text-accent transition-colors"
          >
            <ImageIcon className="h-3.5 w-3.5 text-accent" />
            <span>View on Google Images</span>
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
          <button
            type="button"
            onClick={onClearSearch}
            className="inline-flex items-center gap-1.5 rounded-full border editorial-border bg-canvas px-3.5 py-1.5 text-xs font-medium text-primary-ink hover:border-[#B84A39] hover:text-accent transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Clear search
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-6">
          <div className="rounded-2xl border editorial-border bg-surface p-6">
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="h-40 w-full sm:w-40 shrink-0 rounded-xl editorial-shimmer" />
              <div className="flex-1 space-y-3">
                <div className="h-3 w-40 rounded editorial-shimmer" />
                <div className="h-8 w-2/3 rounded editorial-shimmer" />
                <div className="h-4 w-full rounded editorial-shimmer" />
                <div className="h-4 w-5/6 rounded editorial-shimmer" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[4/5] rounded-2xl editorial-shimmer"
              />
            ))}
          </div>
        </div>
      )}

      {/* Results Content */}
      {!loading && result && (
        <>
          {/* If user explicitly asked for images/photos/looks, showcase Visual Gallery right at the top! */}
          {isVisualQuery && visualGallerySection}

          {/* Primary Atelier Answer Card */}
          {answerCard && (
            <motion.section
              key={result.query}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              aria-label="Atelier Answer"
              className="overflow-hidden rounded-2xl border border-[#B84A39]/30 dark:border-[#DE6F5B]/35 bg-surface shadow-[0_14px_40px_rgba(0,0,0,0.06)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.48)]"
            >
              <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-7">
                {answerCard.thumbnailUrl && !answerImgFailed ? (
                  <div className="h-48 w-full sm:h-44 sm:w-44 shrink-0 overflow-hidden rounded-xl border editorial-border bg-subtle">
                    <img
                      src={answerCard.thumbnailUrl}
                      alt={answerCard.title}
                      referrerPolicy="no-referrer"
                      onError={() => setAnswerImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-36 w-full sm:h-44 sm:w-44 shrink-0 flex-col justify-between rounded-xl bg-gradient-to-br from-[#1A1918] via-[#3A2F2A] to-[#B84A39] p-4 text-[#F9F8F6]">
                    <span className="text-[9px] uppercase tracking-[0.22em] opacity-80">
                      Atelier Dossier
                    </span>
                    <span className="font-serif text-4xl italic font-medium leading-none">
                      {answerCard.title.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="h-px w-10 bg-white/50" />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B84A39]/14 dark:bg-[#DE6F5B]/18 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                        <Sparkles className="h-3 w-3" />
                        {answerCard.badge}
                      </span>
                      <span className="text-xs text-muted-stone">
                        {answerCard.sourceLabel}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-serif text-2xl sm:text-4xl font-semibold tracking-tight text-primary-ink leading-tight">
                      {answerCard.title}
                    </h3>

                    <p className="mt-3 text-xs sm:text-sm leading-relaxed text-primary-ink/90">
                      {answerCard.body}
                    </p>

                    {/* Timeline Context (Past -> Present -> Future) */}
                    {answerCard.timeline &&
                      (answerCard.timeline.past ||
                        answerCard.timeline.present ||
                        answerCard.timeline.future) && (
                        <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                          {answerCard.timeline.past && (
                            <div className="rounded-xl border editorial-border bg-canvas/80 p-3">
                              <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-stone">
                                <History className="h-3 w-3 text-accent" />
                                Past Origin
                              </p>
                              <p className="mt-1 text-[11px] leading-relaxed text-primary-ink/85">
                                {answerCard.timeline.past}
                              </p>
                            </div>
                          )}
                          {answerCard.timeline.present && (
                            <div className="rounded-xl border editorial-border bg-canvas/80 p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                                Present Relevance
                              </p>
                              <p className="mt-1 text-[11px] leading-relaxed text-primary-ink/85">
                                {answerCard.timeline.present}
                              </p>
                            </div>
                          )}
                          {answerCard.timeline.future && (
                            <div className="rounded-xl border editorial-border bg-canvas/80 p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#556146] dark:text-[#9AB082]">
                                Future Outlook
                              </p>
                              <p className="mt-1 text-[11px] leading-relaxed text-primary-ink/85">
                                {answerCard.timeline.future}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                    {/* Clickable Rabbit-Hole Entities */}
                    {answerCard.highlights.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-stone">
                          Explore:
                        </span>
                        {answerCard.highlights.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSearchTopic(tag)}
                            className="inline-flex items-center gap-1 rounded-full border editorial-border bg-canvas px-3 py-1 text-[11px] font-medium text-primary-ink hover:border-[#B84A39] dark:hover:border-[#DE6F5B] hover:text-accent transition-colors cursor-pointer"
                            title={`Search ATELIER for "${tag}"`}
                          >
                            <Search className="h-2.5 w-2.5 opacity-60" />
                            <span>{tag}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Live Web Citations */}
                  {answerCard.citations.length > 0 && (
                    <div className="mt-5 border-t editorial-border pt-3.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-stone mb-2">
                        Live Sources &amp; Citations
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {answerCard.citations.map((cite) => (
                          <a
                            key={cite.url}
                            href={cite.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border editorial-border bg-canvas px-3 py-1 text-[11px] font-medium text-primary-ink hover:border-[#B84A39] hover:text-accent transition-colors"
                          >
                            <span className="max-w-[220px] truncate">
                              {cite.title}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.section>
          )}

          {/* For standard non-visual queries, place Visual Gallery right below the Atelier Answer */}
          {!isVisualQuery && visualGallerySection}

          {/* Met Museum Costume Institute Artifacts */}
          {museumArtifacts.length > 0 && (
            <section aria-label="Met Museum Costume Archive Matches">
              <div className="mb-3.5 flex items-center justify-between">
                <h3 className="inline-flex items-center gap-2 font-serif text-2xl font-medium text-primary-ink">
                  <Landmark className="h-5 w-5 text-accent" />
                  From The Met Costume Institute Archive
                </h3>
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted-stone">
                  Historical Precedents
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {museumArtifacts.map((artifact) => {
                  const imgOk =
                    Boolean(artifact.imageUrl) &&
                    !failedMetImgs[artifact.objectID];
                  const savedId = `met-${artifact.objectID}`;
                  return (
                    <article
                      key={artifact.objectID}
                      className="group flex flex-col overflow-hidden rounded-2xl border editorial-border bg-surface"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-subtle">
                        {imgOk ? (
                          <img
                            src={artifact.imageUrl}
                            alt={artifact.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedMetImgs((prev) => ({
                                ...prev,
                                [artifact.objectID]: true,
                              }))
                            }
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-end bg-gradient-to-br from-[#1B1917] to-[#6E4D3B] p-4 text-[#F9F8F6]">
                            <span className="font-serif text-lg italic">
                              {artifact.title}
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveCapsule(artifactToSavedItem(artifact))
                          }
                          className={cn(
                            "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer",
                            isSaved(savedId)
                              ? "bg-[#B84A39] text-white"
                              : "bg-[#111111]/65 text-white hover:bg-[#111111]"
                          )}
                          aria-label={`Pin ${artifact.title} to Moodboard`}
                        >
                          {isSaved(savedId) ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                            {artifact.objectDate}
                          </span>
                          <h4 className="mt-1 font-serif text-lg font-semibold leading-snug text-primary-ink line-clamp-2">
                            {artifact.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() =>
                              onSearchTopic(
                                artifact.artistDisplayName !==
                                  "House / Maker Unknown"
                                  ? artifact.artistDisplayName
                                  : artifact.culture
                              )
                            }
                            className="mt-1 text-left text-[11px] font-medium text-muted-stone hover:text-accent hover:underline cursor-pointer"
                          >
                            {artifact.artistDisplayName} · {artifact.culture}
                          </button>
                        </div>
                        <a
                          href={artifact.objectURL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-primary-ink hover:text-accent"
                        >
                          View at The Met
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Local Daily Capsule Archive Matches */}
          {hasCapsuleMatches && capsule && (
            <section aria-label="Daily Capsule Archive Matches">
              <div className="mb-3.5 flex items-center justify-between">
                <h3 className="font-serif text-2xl font-medium text-primary-ink">
                  From The Daily Capsule Archive
                </h3>
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted-stone">
                  Studio Reference
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {capsule.designers.map((designer) => (
                  <div
                    key={designer.id}
                    className="flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#556146] dark:text-[#9AB082]">
                          <Award className="h-3 w-3" />
                          Designer Profile
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveCapsule(designerToSavedItem(designer))
                          }
                          className={cn(
                            "rounded-full p-1.5 transition-colors cursor-pointer",
                            isSaved(designer.id)
                              ? "bg-[#B84A39]/15 text-accent"
                              : "text-muted-stone hover:bg-subtle hover:text-primary-ink"
                          )}
                          aria-label={`Pin ${designer.name} to Moodboard`}
                        >
                          {isSaved(designer.id) ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSearchTopic(designer.name)}
                        className="mt-2 text-left font-serif text-2xl font-semibold text-primary-ink hover:text-accent transition-colors cursor-pointer"
                      >
                        {designer.name}
                      </button>
                      <p className="text-xs text-muted-stone">
                        {designer.label} · {designer.origin}
                      </p>
                      <p className="mt-2.5 text-xs leading-relaxed text-primary-ink/85">
                        {designer.signatureStyle}
                      </p>
                    </div>
                    <p className="mt-3 rounded-xl border editorial-border bg-canvas/80 p-2.5 text-[11px] text-muted-stone">
                      <strong className="text-primary-ink">
                        Studio Insight:{" "}
                      </strong>
                      {designer.niftNote}
                    </p>
                  </div>
                ))}

                {capsule.crafts.map((craft) => (
                  <div
                    key={craft.id}
                    className="flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                          <Layers className="h-3 w-3" />
                          Textile &amp; Craft
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveCapsule(craftToSavedItem(craft))
                          }
                          className={cn(
                            "rounded-full p-1.5 transition-colors cursor-pointer",
                            isSaved(craft.id)
                              ? "bg-[#B84A39]/15 text-accent"
                              : "text-muted-stone hover:bg-subtle hover:text-primary-ink"
                          )}
                          aria-label={`Pin ${craft.name} to Moodboard`}
                        >
                          {isSaved(craft.id) ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSearchTopic(craft.name)}
                        className="mt-2 text-left font-serif text-2xl font-semibold text-primary-ink hover:text-accent transition-colors cursor-pointer"
                      >
                        {craft.name}
                      </button>
                      <p className="text-xs text-muted-stone">
                        {craft.originState} · {craft.region}
                      </p>
                      <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full">
                        {craft.palette.map((hex) => (
                          <span
                            key={hex}
                            style={{ backgroundColor: hex }}
                            className="flex-1"
                          />
                        ))}
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-primary-ink/85">
                        {craft.technique}
                      </p>
                    </div>
                    <p className="mt-3 rounded-xl border editorial-border bg-canvas/80 p-2.5 text-[11px] text-muted-stone">
                      <strong className="text-accent">Craft Note: </strong>
                      {craft.niftTip}
                    </p>
                  </div>
                ))}

                {capsule.terms.map((term) => (
                  <div
                    key={term.id}
                    className="flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                          <BookOpen className="h-3 w-3" />
                          Fashion Lexicon
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveCapsule(termToSavedItem(term))
                          }
                          className={cn(
                            "rounded-full p-1.5 transition-colors cursor-pointer",
                            isSaved(term.id)
                              ? "bg-[#B84A39]/15 text-accent"
                              : "text-muted-stone hover:bg-subtle hover:text-primary-ink"
                          )}
                          aria-label={`Pin ${term.term} to Moodboard`}
                        >
                          {isSaved(term.id) ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSearchTopic(term.term)}
                        className="mt-2 text-left font-serif text-2xl italic font-semibold text-primary-ink hover:text-accent transition-colors cursor-pointer"
                      >
                        {term.term}
                      </button>
                      <p className="font-mono text-[11px] text-muted-stone">
                        {term.pronunciation} · {term.category}
                      </p>
                      <p className="mt-2.5 text-xs leading-relaxed text-primary-ink/85">
                        {term.definition}
                      </p>
                    </div>
                    <p className="mt-3 rounded-xl border editorial-border bg-canvas/80 p-2.5 text-[11px] text-muted-stone">
                      <strong className="text-primary-ink">Studio Tip: </strong>
                      {term.catTip}
                    </p>
                  </div>
                ))}

                {capsule.palettes.map((palette) => (
                  <div
                    key={palette.id}
                    className="flex flex-col justify-between rounded-2xl border editorial-border bg-surface p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                          <Palette className="h-3 w-3" />
                          Daily Creative Brief
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveCapsule(paletteToSavedItem(palette))
                          }
                          className={cn(
                            "rounded-full p-1.5 transition-colors cursor-pointer",
                            isSaved(palette.id)
                              ? "bg-[#B84A39]/15 text-accent"
                              : "text-muted-stone hover:bg-subtle hover:text-primary-ink"
                          )}
                          aria-label={`Pin ${palette.title} to Moodboard`}
                        >
                          {isSaved(palette.id) ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <h4 className="mt-2 font-serif text-2xl font-semibold text-primary-ink">
                        {palette.title}
                      </h4>
                      <div className="mt-3 flex h-8 overflow-hidden rounded-xl border editorial-border">
                        {palette.swatches.map((s) => (
                          <div
                            key={s.hex}
                            style={{ backgroundColor: s.hex }}
                            className="flex-1"
                            title={`${s.name} (${s.hex})`}
                          />
                        ))}
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-primary-ink/85">
                        “{palette.sketchPrompt}”
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Live News & Magazine Articles */}
          {combinedArticles.length > 0 ? (
            <section aria-label="Live Fashion News Matches">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-2xl font-medium text-primary-ink">
                  Live Press &amp; Magazine Dispatches ({combinedArticles.length})
                </h3>
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted-stone">
                  Google News &amp; Atelier Wire
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {combinedArticles.map((article, idx) => (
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
            </section>
          ) : (
            !hasAnswer &&
            !hasCapsuleMatches &&
            visibleImages.length === 0 &&
            museumArtifacts.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed editorial-border bg-surface/60 px-6 py-16 text-center">
                <Sparkles className="h-7 w-7 text-accent opacity-80" />
                <h3 className="mt-3 font-serif text-2xl font-medium text-primary-ink">
                  No live dispatches found for “{query}”
                </h3>
                <p className="mt-1 max-w-md text-xs sm:text-sm text-muted-stone">
                  Try searching for a designer (Sabyasachi, Dior, Iris van
                  Herpen), event (Met Gala 2026, Paris Fashion Week), or textile.
                </p>
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="mt-5 rounded-full bg-[#111111] dark:bg-[#F4F2EE] px-5 py-2 text-xs font-medium text-white dark:text-[#0D0D0D] cursor-pointer"
                >
                  Return to Daily Dispatch
                </button>
              </div>
            )
          )}
        </>
      )}

      {/* Zoomable Visual Reference Lightbox */}
      <AnimatePresence>
        {zoomedImage && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={zoomedImage.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setZoomedImage(null)}
              className="fixed inset-0 bg-black/78 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border editorial-border bg-canvas shadow-2xl md:grid-cols-12"
            >
              <div className="flex items-center justify-center bg-[#0F0F0F] md:col-span-8 max-h-[60vh] md:max-h-[85vh] overflow-hidden">
                <img
                  src={zoomedImage.fullUrl}
                  alt={zoomedImage.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex flex-col justify-between p-6 md:col-span-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
                      {zoomedImage.sourceName}
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomedImage(null)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border editorial-border bg-surface text-muted-stone hover:text-primary-ink cursor-pointer"
                      aria-label="Close image preview"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl font-semibold leading-snug text-primary-ink">
                    {zoomedImage.title}
                  </h3>

                  {zoomedImage.creator && (
                    <p className="mt-2 text-xs text-muted-stone">
                      Credit: {zoomedImage.creator}
                    </p>
                  )}
                  {zoomedImage.license && (
                    <p className="mt-1 font-mono text-[11px] text-muted-stone">
                      License: {zoomedImage.license}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-col gap-2 border-t editorial-border pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleSaveCapsule(searchImageToSavedItem(zoomedImage))
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] dark:bg-[#F4F2EE] px-4 py-2.5 text-xs font-medium text-white dark:text-[#0D0D0D] hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {isSaved(zoomedImage.id) ? (
                      <>
                        <BookmarkCheck className="h-4 w-4 text-[#DE6F5B]" />
                        Saved in Moodboard
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-4 w-4" />
                        Save to Moodboard
                      </>
                    )}
                  </button>
                  <a
                    href={zoomedImage.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border editorial-border bg-surface px-4 py-2 text-xs font-medium text-primary-ink hover:border-[#B84A39] hover:text-accent transition-colors"
                  >
                    Open Original Source
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
