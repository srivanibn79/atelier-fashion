"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Loader2, Search, Sparkles, X } from "lucide-react";
import type {
  Article,
  FeedCategory,
  SavedItem,
  SearchApiResponse,
} from "@/types";
import { ArticleCard } from "./ArticleCard";
import { SearchResultsPanel } from "./SearchResultsPanel";
import { cn } from "@/lib/utils";

const CATEGORIES: FeedCategory[] = [
  "All",
  "Runway & Fashion Weeks",
  "Met Gala & Couture",
  "Indian Fashion",
  "Industry & Business",
  "Design & Architecture",
  "Sustainability & Tech",
];

const QUICK_SEARCH_TOPICS = [
  "Deepika Padukone wedding dress image",
  "Met Gala 2026",
  "Sabyasachi",
  "Paris Fashion Week",
  "Ikat",
  "haute couture vs pret-a-porter",
];

const PAGE_SIZE = 18;

interface FeedSectionProps {
  articles: Article[];
  loading: boolean;
  isSaved: (id: string) => boolean;
  onOpenArticle: (article: Article) => void;
  onToggleSave: (article: Article) => void;
  onToggleSaveCapsule: (item: SavedItem) => void;
  externalSearch?: { query: string; nonce: number } | null;
}

export function FeedSection({
  articles,
  loading,
  isSaved,
  onOpenArticle,
  onToggleSave,
  onToggleSaveCapsule,
  externalSearch,
}: FeedSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<FeedCategory>("All");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearchTerm, setActiveSearchTerm] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<SearchApiResponse | null>(
    null
  );

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const lastExecutedQueryRef = useRef("");
  const sectionRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const cancelPendingDebounce = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const executeLiveSearch = useCallback(
    async (raw: string, force = false) => {
      cancelPendingDebounce();

      const trimmed = raw.trim();
      if (trimmed.length < 2) {
        abortRef.current?.abort();
        requestIdRef.current += 1;
        lastExecutedQueryRef.current = "";
        setActiveSearchTerm("");
        setSearchResult(null);
        setSearchLoading(false);
        return;
      }

      const normalized = trimmed.toLowerCase();
      if (!force && normalized === lastExecutedQueryRef.current) {
        return;
      }

      lastExecutedQueryRef.current = normalized;
      abortRef.current?.abort();

      const controller = new AbortController();
      abortRef.current = controller;
      const reqId = ++requestIdRef.current;

      setActiveSearchTerm(trimmed);
      setSearchLoading(true);

      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Search failed");
        const data: SearchApiResponse = await res.json();

        if (reqId === requestIdRef.current && !controller.signal.aborted) {
          setSearchResult(data);
          setSearchLoading(false);
        }
      } catch (err) {
        if (
          (err as Error)?.name !== "AbortError" &&
          reqId === requestIdRef.current
        ) {
          setSearchResult({
            query: trimmed,
            cleanQuery: trimmed,
            isVisualQuery: false,
            atelierAnswer: null,
            spotlight: null,
            images: [],
            museumArtifacts: [],
            niftMatches: { crafts: [], designers: [], terms: [], palettes: [] },
            articles: [],
            searchedAt: new Date().toISOString(),
          });
          setSearchLoading(false);
        }
      }
    },
    [cancelPendingDebounce]
  );

  // Sync external search triggered from top header Search button / Cmd+K Command Bar
  useEffect(() => {
    if (!externalSearch?.query) return;
    const q = externalSearch.query.trim();
    setSearchQuery(q);
    executeLiveSearch(q, true);
    requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      inputRef.current?.focus({ preventScroll: true });
    });
  }, [externalSearch, executeLiveSearch]);

  // 400ms debounced universal search while typing
  useEffect(() => {
    cancelPendingDebounce();

    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      if (lastExecutedQueryRef.current !== "") {
        abortRef.current?.abort();
        requestIdRef.current += 1;
        lastExecutedQueryRef.current = "";
        setActiveSearchTerm("");
        setSearchResult(null);
        setSearchLoading(false);
      }
      return;
    }

    if (trimmed.toLowerCase() === lastExecutedQueryRef.current) {
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      executeLiveSearch(trimmed, false);
    }, 700);

    return () => {
      cancelPendingDebounce();
    };
  }, [searchQuery, executeLiveSearch, cancelPendingDebounce]);

  useEffect(() => {
    return () => {
      cancelPendingDebounce();
      abortRef.current?.abort();
    };
  }, [cancelPendingDebounce]);

  const handleSelectCategory = (category: FeedCategory) => {
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    cancelPendingDebounce();
    executeLiveSearch(searchQuery, true);
  };

  const handleQuickTopic = (topic: string) => {
    cancelPendingDebounce();
    setSearchQuery(topic);
    executeLiveSearch(topic, true);
  };

  const handleClearSearch = () => {
    cancelPendingDebounce();
    abortRef.current?.abort();
    requestIdRef.current += 1;
    lastExecutedQueryRef.current = "";
    setSearchQuery("");
    setActiveSearchTerm("");
    setSearchResult(null);
    setSearchLoading(false);
  };

  const matchingHomeArticles = useMemo(() => {
    const q = (activeSearchTerm || searchQuery).trim().toLowerCase();
    if (!q) return [];
    return articles.filter(
      (article) =>
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.source.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [articles, activeSearchTerm, searchQuery]);

  const filteredHomeArticles = useMemo(() => {
    return articles.filter(
      (article) =>
        selectedCategory === "All" || article.category === selectedCategory
    );
  }, [articles, selectedCategory]);

  const visibleHomeArticles = useMemo(
    () => filteredHomeArticles.slice(0, visibleCount),
    [filteredHomeArticles, visibleCount]
  );

  const remainingCount = Math.max(
    0,
    filteredHomeArticles.length - visibleHomeArticles.length
  );

  const isLiveSearchMode = activeSearchTerm.length >= 2;

  return (
    <section
      id="atelier-dispatch-search"
      ref={sectionRef}
      aria-label="Live Fashion and Design Feed"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6 pt-4 pb-16"
    >
      {/* Section Header & Universal Search */}
      <div className="flex flex-col gap-4 border-b editorial-border pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-stone">
            Global Fashion Weeks · Met Gala · Indian Craft · Architecture
          </p>
          <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-primary-ink">
            The Daily Fashion &amp; Design Dispatch
          </h2>
        </div>

        {/* Universal Live Search Input */}
        <div className="w-full lg:w-[460px]">
          <form onSubmit={handleSearchSubmit} className="relative">
            {searchLoading ? (
              <Loader2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-accent" />
            ) : (
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-stone" />
            )}
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search designers, textiles, events, or image queries..."
              aria-label="Search designers, textiles, trends, events, and images"
              className="w-full rounded-full border editorial-border bg-surface py-2.5 pl-10 pr-10 text-xs sm:text-sm text-primary-ink placeholder:text-muted-stone focus:border-[#B84A39] dark:focus:border-[#DE6F5B] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-stone hover:bg-subtle hover:text-primary-ink cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          {/* Quick Search Discovery Chips */}
          <div className="mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-muted-stone">
              Explore:
            </span>
            {QUICK_SEARCH_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => handleQuickTopic(topic)}
                className="shrink-0 rounded-full border editorial-border bg-surface px-2.5 py-0.5 text-[10px] font-medium text-muted-stone hover:border-[#B84A39] hover:text-primary-ink transition-colors cursor-pointer"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Universal Search Results View */}
      {isLiveSearchMode ? (
        <SearchResultsPanel
          query={activeSearchTerm}
          loading={searchLoading}
          result={searchResult}
          matchingHomeArticles={matchingHomeArticles}
          isSaved={isSaved}
          onOpenArticle={onOpenArticle}
          onToggleSaveArticle={onToggleSave}
          onToggleSaveCapsule={onToggleSaveCapsule}
          onSearchTopic={handleQuickTopic}
          onClearSearch={handleClearSearch}
        />
      ) : (
        <>
          {/* Category Filter Pills with Framer Motion layoutId */}
          <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  className={cn(
                    "relative shrink-0 rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-colors cursor-pointer",
                    isActive
                      ? "text-white dark:text-[#0D0D0D]"
                      : "border editorial-border bg-surface text-muted-stone hover:text-primary-ink"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="category-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[#111111] dark:bg-[#F4F2EE]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          {/* Shimmering Editorial Skeleton Loaders */}
          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-2xl border editorial-border bg-surface overflow-hidden">
                <div className="aspect-[16/10] editorial-shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-32 rounded editorial-shimmer" />
                  <div className="h-8 w-5/6 rounded editorial-shimmer" />
                  <div className="h-4 w-full rounded editorial-shimmer" />
                </div>
              </div>
              <div className="lg:col-span-5 rounded-2xl border editorial-border bg-surface overflow-hidden">
                <div className="aspect-[4/3] editorial-shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-28 rounded editorial-shimmer" />
                  <div className="h-7 w-4/5 rounded editorial-shimmer" />
                  <div className="h-4 w-full rounded editorial-shimmer" />
                </div>
              </div>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="lg:col-span-4 rounded-2xl border editorial-border bg-surface overflow-hidden"
                >
                  <div className="aspect-[4/3] editorial-shimmer" />
                  <div className="p-5 space-y-2.5">
                    <div className="h-3 w-24 rounded editorial-shimmer" />
                    <div className="h-6 w-11/12 rounded editorial-shimmer" />
                    <div className="h-4 w-full rounded editorial-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredHomeArticles.length === 0 ? (
            <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed editorial-border bg-surface/60 px-6 py-16 text-center">
              <Sparkles className="h-7 w-7 text-accent opacity-75" />
              <h3 className="mt-3 font-serif text-2xl font-medium text-primary-ink">
                No dispatches in “{selectedCategory}” right now
              </h3>
              <button
                type="button"
                onClick={() => handleSelectCategory("All")}
                className="mt-5 rounded-full bg-[#111111] dark:bg-[#F4F2EE] px-5 py-2 text-xs font-medium text-white dark:text-[#0D0D0D] cursor-pointer"
              >
                Show All Dispatches
              </button>
            </div>
          ) : (
            <>
              {/* Asymmetric Editorial Bento Grid */}
              <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
                {visibleHomeArticles.map((article, idx) => {
                  let colSpan = "lg:col-span-4";
                  let variant: "hero" | "secondary" | "standard" | "wide" =
                    "standard";

                  if (idx === 0) {
                    colSpan = "lg:col-span-7";
                    variant = "hero";
                  } else if (idx === 1) {
                    colSpan = "lg:col-span-5";
                    variant = "secondary";
                  } else if (idx === 5) {
                    colSpan = "lg:col-span-8";
                    variant = "wide";
                  } else if (idx === 6) {
                    colSpan = "lg:col-span-4";
                    variant = "standard";
                  }

                  return (
                    <div key={article.id} className={cn("flex", colSpan)}>
                      <ArticleCard
                        article={article}
                        variant={variant}
                        isSaved={isSaved(article.id)}
                        onOpen={onOpenArticle}
                        onToggleSave={onToggleSave}
                        index={idx}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Load More Pagination Bar */}
              <div className="mt-10 flex flex-col items-center justify-center gap-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted-stone">
                  Showing {visibleHomeArticles.length} of{" "}
                  {filteredHomeArticles.length} dispatches
                </p>
                {remainingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="inline-flex items-center gap-2 rounded-full border editorial-border bg-surface px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-ink hover:border-[#B84A39] hover:text-accent transition-colors cursor-pointer"
                  >
                    <span>
                      Load More ({Math.min(remainingCount, PAGE_SIZE)} more)
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
