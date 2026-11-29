"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  BookMarked,
  Download,
  ExternalLink,
  LayoutGrid,
  PenLine,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { SyncAccountButton } from "./SyncAccountButton";
import type { SyncStatus } from "@/lib/storage";
import type { Article, SavedItem, SavedItemKind } from "@/types";
import { cn, formatEditorialDate } from "@/lib/utils";

interface MoodboardViewProps {
  items: SavedItem[];
  initialFilter?: "all" | "readLater";
  syncStatus: SyncStatus;
  onUpdateNote: (id: string, note: string) => void;
  onRemoveItem: (id: string) => void;
  onToggleReadLater: (item: SavedItem) => void;
  onImportItems: (items: SavedItem[]) => number;
  onOpenArticle: (article: Article) => void;
  onNavigateHome: () => void;
  onNavigateNift: () => void;
}

type MoodboardFilter = "all" | "articles" | "capsules" | "readLater";

const KIND_LABELS: Record<SavedItemKind, string> = {
  article: "Editorial",
  craft: "Indian Craft",
  designer: "Designer",
  term: "Fashion Term",
  palette: "Color & Sketch",
  artifact: "Museum Archive",
  image: "Visual Reference",
};

export function MoodboardView({
  items,
  initialFilter = "all",
  syncStatus,
  onUpdateNote,
  onRemoveItem,
  onToggleReadLater,
  onImportItems,
  onOpenArticle,
  onNavigateHome,
  onNavigateNift,
}: MoodboardViewProps) {
  const [filter, setFilter] = useState<MoodboardFilter>(initialFilter);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportJson = () => {
    const payload = {
      app: "ATELIER",
      exportedAt: new Date().toISOString(),
      items,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `atelier-moodboard-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: SavedItem[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.items)
          ? parsed.items
          : [];
      if (list.length === 0) {
        setImportError("No valid ATELIER saved items found in that JSON file.");
        return;
      }
      onImportItems(list);
    } catch {
      setImportError("Could not read JSON file — please choose a valid backup.");
    }
  };

  // Sync if user switches between Moodboard and Read Later tabs
  React.useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter === "readLater") return item.readLater;
      if (filter === "articles") return item.kind === "article";
      if (filter === "capsules") return item.kind !== "article";
      return true;
    });
  }, [items, filter]);

  return (
    <section
      aria-label="My Atelier Moodboard"
      className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-20"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 border-b editorial-border pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            <LayoutGrid className="h-3.5 w-3.5" />
            {filter === "readLater" ? "Reading Queue" : "My Atelier Moodboard"}
          </p>
          <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-primary-ink">
            {filter === "readLater"
              ? "Saved for Deep Reading"
              : "Portfolio References & Studio Notes"}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-muted-stone">
            Save silhouettes, color stories, and industry insights for your next
            collection.{" "}
            {syncStatus === "synced"
              ? "Synced to your private cloud Atelier."
              : "Saved instantly in your browser — sign in anytime to sync across devices."}
          </p>

          {/* Subtle Cloud Sync + Export / Import JSON Controls */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <SyncAccountButton syncStatus={syncStatus} />
            <button
              type="button"
              onClick={handleExportJson}
              disabled={items.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border editorial-border bg-surface px-3 py-1.5 text-xs font-medium text-primary-ink hover:border-[#B84A39] hover:text-accent disabled:opacity-45 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border editorial-border bg-surface px-3 py-1.5 text-xs font-medium text-primary-ink hover:border-[#B84A39] hover:text-accent transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="Import ATELIER Moodboard JSON backup"
            />
          </div>
          {importError && (
            <p className="mt-2 text-xs text-accent">{importError}</p>
          )}
        </div>

        {/* Sub-filters */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `All (${items.length})` },
              {
                id: "articles",
                label: `Articles (${items.filter((i) => i.kind === "article").length})`,
              },
              {
                id: "capsules",
                label: `Capsule Cards (${items.filter((i) => i.kind !== "article").length})`,
              },
              {
                id: "readLater",
                label: `Read Later (${items.filter((i) => i.readLater).length})`,
              },
            ] as { id: MoodboardFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                filter === tab.id
                  ? "bg-[#111111] text-white dark:bg-[#F4F2EE] dark:text-[#0D0D0D]"
                  : "border editorial-border bg-surface text-muted-stone hover:text-primary-ink"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed editorial-border bg-surface/60 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-subtle text-accent">
            {filter === "readLater" ? (
              <BookMarked className="h-5 w-5" />
            ) : (
              <Bookmark className="h-5 w-5" />
            )}
          </div>
          <h3 className="mt-4 font-serif text-2xl sm:text-3xl font-medium text-primary-ink">
            {filter === "readLater"
              ? "Your reading queue is clear"
              : "Your Atelier Moodboard is waiting"}
          </h3>
          <p className="mt-2 max-w-md text-xs sm:text-sm leading-relaxed text-muted-stone">
            Save silhouettes, color stories, and industry insights for your next
            collection — tap the bookmark icon on any dispatch or Daily Capsule
            card to pin it here.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="rounded-full bg-[#111111] dark:bg-[#F4F2EE] px-5 py-2.5 text-xs font-medium text-white dark:text-[#0D0D0D] cursor-pointer"
            >
              Explore Daily Dispatch
            </button>
            <button
              type="button"
              onClick={onNavigateNift}
              className="inline-flex items-center gap-1.5 rounded-full border editorial-border bg-surface px-5 py-2.5 text-xs font-medium text-primary-ink hover:bg-subtle cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Browse Daily Capsule
            </button>
          </div>
        </div>
      ) : (
        /* Masonry Grid */
        <div className="mt-7 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {filteredItems.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.25) }}
              className="mb-5 break-inside-avoid overflow-hidden rounded-2xl border editorial-border bg-surface shadow-[0_6px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.3)]"
            >
              {/* Visual Top Banner */}
              {item.imageUrl ? (
                <div
                  onClick={() => item.article && onOpenArticle(item.article)}
                  className={cn(
                    "overflow-hidden bg-subtle aspect-[16/10]",
                    item.article && "cursor-pointer"
                  )}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
              ) : item.swatches && item.swatches.length > 0 ? (
                <div className="flex h-16 w-full">
                  {item.swatches.map((s) => (
                    <div
                      key={s.hex}
                      style={{ backgroundColor: s.hex }}
                      className="flex flex-1 items-end p-2"
                    >
                      <span className="rounded bg-black/45 px-1 py-0.5 font-mono text-[9px] text-white">
                        {s.hex}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  style={{ backgroundColor: item.accentHex || "#1C1B1A" }}
                  className="h-2.5 w-full"
                />
              )}

              {/* Card Body */}
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-subtle px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                    {KIND_LABELS[item.kind]}
                  </span>
                  <div className="flex items-center gap-1">
                    {item.kind === "article" && (
                      <button
                        type="button"
                        onClick={() => onToggleReadLater(item)}
                        className={cn(
                          "rounded-full p-1.5 transition-colors cursor-pointer",
                          item.readLater
                            ? "bg-[#556146]/15 text-[#556146] dark:text-[#8FA177]"
                            : "text-muted-stone hover:bg-subtle hover:text-primary-ink"
                        )}
                        title={
                          item.readLater
                            ? "Remove from Read Later"
                            : "Add to Read Later"
                        }
                        aria-label="Toggle Read Later"
                      >
                        <BookMarked className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="rounded-full p-1.5 text-muted-stone hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3
                  onClick={() => item.article && onOpenArticle(item.article)}
                  className={cn(
                    "mt-3 font-serif text-xl sm:text-2xl font-semibold leading-tight text-primary-ink",
                    item.article && "cursor-pointer hover:text-accent transition-colors"
                  )}
                >
                  {item.title}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-muted-stone">
                  {item.subtitle}
                </p>

                {/* Personal Moodboard Note Input */}
                <div className="mt-4 rounded-xl border editorial-border bg-canvas/80 p-3">
                  <label
                    htmlFor={`note-${item.id}`}
                    className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-stone"
                  >
                    <PenLine className="h-3 w-3 text-accent" />
                    Atelier Note
                  </label>
                  <textarea
                    id={`note-${item.id}`}
                    rows={2}
                    value={item.note}
                    onChange={(e) => onUpdateNote(item.id, e.target.value)}
                    placeholder="Save silhouettes, color stories, and industry insights for your next collection..."
                    className="mt-1.5 w-full resize-none bg-transparent text-xs leading-relaxed text-primary-ink placeholder:text-muted-stone/75 focus:outline-none"
                  />
                </div>

                {/* Footer meta */}
                <div className="mt-3.5 flex items-center justify-between text-[11px] text-muted-stone">
                  <span>Pinned {formatEditorialDate(item.savedAt)}</span>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary-ink hover:text-accent transition-colors"
                    >
                      Source
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
