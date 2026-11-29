"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EditorialHeader } from "@/components/EditorialHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { NiftDailyCapsule } from "@/components/NiftDailyCapsule";
import { FeedSection } from "@/components/FeedSection";
import { ArticleModal } from "@/components/ArticleModal";
import { MoodboardView } from "@/components/MoodboardView";
import { SearchCommandModal } from "@/components/SearchCommandModal";
import { ArchiveTimelineView } from "@/components/ArchiveTimelineView";
import { useAuth } from "@/context/AuthContext";
import { X } from "lucide-react";
import {
  articleToSavedItem,
  useAtelierStore,
} from "@/lib/storage";
import type { Article, FeedApiResponse, NavTab } from "@/types";

export default function AtelierHomePage() {
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveSourcesCount, setLiveSourcesCount] = useState<number | undefined>(
    undefined
  );
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [externalSearch, setExternalSearch] = useState<{
    query: string;
    nonce: number;
  } | null>(null);

  // Global Cmd+K / Ctrl+K shortcut for instant search from anywhere
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const { authToast, dismissAuthToast } = useAuth();
  const {
    items: savedItems,
    syncStatus,
    syncToast,
    dismissSyncToast,
    isSaved,
    isReadLater,
    toggleSave,
    toggleReadLater,
    updateNote,
    removeItem,
    importItems,
  } = useAtelierStore();

  const fetchFeed = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }
      const res = await fetch(
        forceRefresh ? "/api/feed?refresh=1" : "/api/feed"
      );
      if (!res.ok) throw new Error("Feed request failed");
      const data: FeedApiResponse = await res.json();
      setArticles(data.articles || []);
      setLiveSourcesCount(data.liveSourcesCount);
    } catch {
      // Keep existing articles if refresh fails
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed(false);
  }, [fetchFeed]);

  const handleToggleArticleSave = useCallback(
    (article: Article) => {
      toggleSave(articleToSavedItem(article));
    },
    [toggleSave]
  );

  const handleToggleArticleReadLater = useCallback(
    (article: Article) => {
      toggleReadLater(articleToSavedItem(article, true));
    },
    [toggleReadLater]
  );

  const handleSaveArticleNote = useCallback(
    (article: Article, note: string) => {
      if (!isSaved(article.id)) {
        toggleSave({ ...articleToSavedItem(article), note });
      } else {
        updateNote(article.id, note);
      }
    },
    [isSaved, toggleSave, updateNote]
  );

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCommandSearch = useCallback((query: string) => {
    setActiveTab("home");
    setExternalSearch({ query, nonce: Date.now() });
  }, []);

  const selectedArticleNote = selectedArticle
    ? savedItems.find((i) => i.id === selectedArticle.id)?.note || ""
    : "";

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-primary-ink pb-safe-nav md:pb-0">
      <EditorialHeader
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        savedCount={savedItems.length}
        liveSourcesCount={liveSourcesCount}
        isRefreshing={isRefreshing}
        onRefreshFeed={() => fetchFeed(true)}
        onOpenSearch={() => setSearchModalOpen(true)}
        syncStatus={syncStatus}
      />

      <main className="flex-1">
        {activeTab === "home" && (
          <>
            <NiftDailyCapsule
              isSaved={isSaved}
              onToggleSave={toggleSave}
              onExploreTopic={handleCommandSearch}
              expandedMode={false}
            />
            <FeedSection
              articles={articles}
              loading={loading}
              isSaved={isSaved}
              onOpenArticle={setSelectedArticle}
              onToggleSave={handleToggleArticleSave}
              onToggleSaveCapsule={toggleSave}
              externalSearch={externalSearch}
            />
          </>
        )}

        {activeTab === "nift" && (
          <NiftDailyCapsule
            isSaved={isSaved}
            onToggleSave={toggleSave}
            onExploreTopic={handleCommandSearch}
            expandedMode={true}
          />
        )}

        {activeTab === "archive" && (
          <ArchiveTimelineView
            presentArticles={articles}
            isSaved={isSaved}
            onOpenArticle={setSelectedArticle}
            onToggleSaveArticle={handleToggleArticleSave}
            onToggleSaveItem={toggleSave}
            onExploreTopic={handleCommandSearch}
            onJumpToFeed={() => handleSelectTab("home")}
          />
        )}

        {(activeTab === "moodboard" || activeTab === "saved") && (
          <MoodboardView
            items={savedItems}
            initialFilter={activeTab === "saved" ? "readLater" : "all"}
            syncStatus={syncStatus}
            onUpdateNote={updateNote}
            onRemoveItem={removeItem}
            onToggleReadLater={toggleReadLater}
            onImportItems={importItems}
            onOpenArticle={setSelectedArticle}
            onNavigateHome={() => handleSelectTab("home")}
            onNavigateNift={() => handleSelectTab("nift")}
          />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t editorial-border bg-surface/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 py-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-serif text-2xl font-semibold tracking-[0.16em] text-primary-ink">
              ATELIER
            </p>
            <p className="mt-1 text-xs text-muted-stone">
              ATELIER — Daily Fashion, Design &amp; Industry Intelligence ·
              Curated across global runways, architecture, and Indian textile
              heritage.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.16em] text-muted-stone">
            <span>BoF · Vogue · WWD · Dezeen</span>
            <span>Vogue India · AD India · Homegrown</span>
          </div>
        </div>
      </footer>

      {/* Reader Slide-Over Drawer */}
      <ArticleModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
        isSaved={selectedArticle ? isSaved(selectedArticle.id) : false}
        isReadLater={selectedArticle ? isReadLater(selectedArticle.id) : false}
        existingNote={selectedArticleNote}
        onToggleSave={handleToggleArticleSave}
        onToggleReadLater={handleToggleArticleReadLater}
        onSaveNote={handleSaveArticleNote}
      />

      {/* Global Search Command Bar Modal (Cmd+K / Ctrl+K) */}
      <SearchCommandModal
        open={searchModalOpen}
        initialQuery={externalSearch?.query || ""}
        onClose={() => setSearchModalOpen(false)}
        onSubmitQuery={handleCommandSearch}
      />

      {/* Subtle Cloud Sync / Auth Status Toast */}
      {(syncToast || authToast) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-24 md:bottom-6 z-50 flex max-w-sm items-center gap-3 rounded-full border editorial-border bg-[#111111] dark:bg-[#F4F2EE] px-4 py-2.5 text-xs font-medium text-[#F9F8F6] dark:text-[#0D0D0D] shadow-xl"
        >
          <span>{syncToast || authToast}</span>
          <button
            type="button"
            onClick={() => {
              dismissSyncToast();
              dismissAuthToast();
            }}
            className="rounded-full p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Mobile Floating Frosted-Glass Bottom Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        savedCount={savedItems.length}
      />
    </div>
  );
}
