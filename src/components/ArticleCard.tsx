"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Bookmark, BookmarkCheck, Clock } from "lucide-react";
import type { Article, EditorialTone } from "@/types";
import { cn, formatEditorialDate } from "@/lib/utils";

interface ArticleCardProps {
  article: Article;
  variant?: "hero" | "secondary" | "standard" | "wide";
  isSaved: boolean;
  onOpen: (article: Article) => void;
  onToggleSave: (article: Article) => void;
  index: number;
}

const EDITORIAL_FALLBACK_STYLES: Record<
  EditorialTone,
  { bg: string; accent: string; monogram: string }
> = {
  terracotta: {
    bg: "from-[#7E2F24] via-[#B84A39] to-[#D9826B]",
    accent: "text-[#FDECE7]",
    monogram: "ATELIER / CRAFT",
  },
  olive: {
    bg: "from-[#2D3624] via-[#556146] to-[#879474]",
    accent: "text-[#EFF3E8]",
    monogram: "ATELIER / MATERIAL",
  },
  obsidian: {
    bg: "from-[#0E0E0E] via-[#232220] to-[#413E3A]",
    accent: "text-[#F4F2EE]",
    monogram: "ATELIER / RUNWAY",
  },
  sand: {
    bg: "from-[#7A6B58] via-[#A99780] to-[#D4C7B4]",
    accent: "text-[#1A1815]",
    monogram: "ATELIER / ARCHIVE",
  },
  indigo: {
    bg: "from-[#18263A] via-[#2A405E] to-[#4D688A]",
    accent: "text-[#E9F0F8]",
    monogram: "ATELIER / TEXTILE",
  },
  ochre: {
    bg: "from-[#6E491B] via-[#A8752B] to-[#D6AA5B]",
    accent: "text-[#FFF6E5]",
    monogram: "ATELIER / COLOR",
  },
};

export function ArticleCard({
  article,
  variant = "standard",
  isSaved,
  onOpen,
  onToggleSave,
  index,
}: ArticleCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(article.imageUrl) && !imgFailed;
  const fallbackStyle = EDITORIAL_FALLBACK_STYLES[article.accentTone || "obsidian"];

  const isHero = variant === "hero";
  const isWide = variant === "wide";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.5,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={() => onOpen(article)}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border editorial-border bg-surface cursor-pointer transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)]",
        isWide && "md:flex-row"
      )}
    >
      {/* Visual Cover / Editorial Fallback */}
      <div
        className={cn(
          "relative overflow-hidden bg-subtle shrink-0",
          isHero
            ? "aspect-[16/10] lg:aspect-[16/11]"
            : isWide
              ? "aspect-[16/10] md:aspect-auto md:w-[46%]"
              : "aspect-[4/3]"
        )}
      >
        {showImage ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div
            className={cn(
              "relative flex h-full w-full flex-col justify-between bg-gradient-to-br p-5 sm:p-6 transition-transform duration-700 ease-out group-hover:scale-[1.04]",
              fallbackStyle.bg,
              fallbackStyle.accent
            )}
          >
            {/* Subtle editorial grid ornament */}
            <div
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />
            <div className="relative z-10 my-auto pt-10 pb-2">
              <p className="font-serif text-3xl sm:text-4xl italic font-medium leading-[1.08] tracking-tight opacity-95 line-clamp-3">
                {article.source}
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.2em] opacity-75">
                {article.category}
              </p>
            </div>
            <div className="relative z-10 flex items-center justify-between border-t border-current/25 pt-3 text-[10px] uppercase tracking-[0.22em] opacity-80">
              <span>{fallbackStyle.monogram}</span>
              <span>No. {String(index + 1).padStart(2, "0")}</span>
            </div>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute left-3.5 top-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="rounded-full bg-[#111111]/75 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F9F8F6] backdrop-blur-md">
            {article.category}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(article);
            }}
            className={cn(
              "pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer",
              isSaved
                ? "bg-[#B84A39] text-white"
                : "bg-[#111111]/60 text-white hover:bg-[#111111]"
            )}
            aria-label={
              isSaved ? "Remove bookmark" : "Bookmark article to My Atelier"
            }
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Editorial Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-muted-stone">
            <span className="font-semibold text-primary-ink">
              {article.source}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatEditorialDate(article.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {article.readingTimeMinutes} min
            </span>
          </div>

          <h3
            className={cn(
              "mt-2.5 font-serif font-semibold leading-[1.16] tracking-tight text-primary-ink",
              isHero ? "text-2xl sm:text-3xl lg:text-[34px]" : "text-xl sm:text-2xl"
            )}
          >
            <span className="bg-gradient-to-r from-current to-current bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">
              {article.title}
            </span>
          </h3>

          <p
            className={cn(
              "mt-2.5 text-xs sm:text-sm leading-relaxed text-muted-stone",
              isHero ? "line-clamp-3" : "line-clamp-2"
            )}
          >
            {article.summary}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t editorial-border pt-3.5">
          <div className="flex flex-wrap gap-1.5">
            {article.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-subtle px-2 py-0.5 text-[10px] font-medium text-muted-stone"
              >
                #{tag}
              </span>
            ))}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-ink">
            <span>Read</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-accent" />
          </span>
        </div>
      </div>
    </motion.article>
  );
}
