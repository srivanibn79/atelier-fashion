"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Moon, Sun, Sparkles, RefreshCw, Search } from "lucide-react";
import { useTheme } from "./Providers";
import { SyncAccountButton } from "./SyncAccountButton";
import { AtelierLogo } from "./AtelierLogo";
import type { SyncStatus } from "@/lib/storage";
import type { NavTab } from "@/types";
import { cn } from "@/lib/utils";

interface EditorialHeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  savedCount: number;
  liveSourcesCount?: number;
  isRefreshing?: boolean;
  onRefreshFeed?: () => void;
  onOpenSearch?: () => void;
  syncStatus?: SyncStatus;
}

const DESKTOP_TABS: { id: NavTab; label: string }[] = [
  { id: "home", label: "Daily Dispatch" },
  { id: "nift", label: "Daily Capsule" },
  { id: "archive", label: "Archive & Eras" },
  { id: "moodboard", label: "My Atelier" },
  { id: "saved", label: "Read Later" },
];

export function EditorialHeader({
  activeTab,
  onSelectTab,
  savedCount,
  liveSourcesCount,
  isRefreshing,
  onRefreshFeed,
  onOpenSearch,
  syncStatus = "guest",
}: EditorialHeaderProps) {
  const { theme, toggleTheme, mounted } = useTheme();
  const [shortcutLabel, setShortcutLabel] = useState("⌘K");

  useEffect(() => {
    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    setShortcutLabel(isMac ? "⌘K" : "Ctrl K");
  }, []);

  const todayFormatted = mounted
    ? new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date())
    : "Daily Editorial Issue";

  const isDarkActive = mounted && theme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b editorial-border bg-canvas/90 backdrop-blur-xl transition-colors">
      {/* Top editorial issue bar */}
      <div className="hidden md:block border-b editorial-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-[11px] uppercase tracking-[0.2em] text-muted-stone">
          <div className="flex items-center gap-3">
            <span>{todayFormatted}</span>
            <span className="h-3 w-px bg-current opacity-30" />
            <span className="inline-flex items-center gap-1.5 text-accent font-medium">
              <Sparkles className="h-3 w-3" />
              Industry Intelligence
            </span>
          </div>
          <div className="flex items-center gap-4">
            {typeof liveSourcesCount === "number" && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                {liveSourcesCount > 0
                  ? `${liveSourcesCount} Live Wire Feeds`
                  : "Curated Offline Edition"}
              </span>
            )}
            {onRefreshFeed && (
              <button
                type="button"
                onClick={onRefreshFeed}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1 hover:text-primary-ink transition-colors disabled:opacity-50 cursor-pointer"
                aria-label="Refresh feed"
              >
                <RefreshCw
                  className={cn("h-3 w-3", isRefreshing && "animate-spin")}
                />
                <span>Sync</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main masthead & navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5 md:py-4">
        {/* Brand Emblem & Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab("home")}
          className="group flex items-center gap-2.5 sm:gap-3 text-left cursor-pointer"
          aria-label="ATELIER Home"
        >
          <AtelierLogo className="h-9 w-7 sm:h-11 sm:w-8.5 transition-transform duration-300 group-hover:scale-[1.04]" />
          <span className="flex flex-col items-start">
            <span className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.14em] leading-none text-primary-ink">
              ATELIER
            </span>
            <span className="mt-0.5 text-[9px] sm:text-[10px] uppercase tracking-[0.26em] text-muted-stone">
              Fashion · Design · Industry Intelligence
            </span>
          </span>
        </button>

        {/* Desktop navigation with Framer Motion shared layoutId */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1"
        >
          {DESKTOP_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={cn(
                  "relative px-4 py-2 text-xs uppercase tracking-[0.16em] font-medium transition-colors cursor-pointer",
                  isActive
                    ? "text-primary-ink"
                    : "text-muted-stone hover:text-primary-ink"
                )}
              >
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {tab.label}
                  {(tab.id === "moodboard" || tab.id === "saved") &&
                    savedCount > 0 &&
                    tab.id === "moodboard" && (
                      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B84A39] px-1 text-[10px] font-semibold text-white">
                        {savedCount}
                      </span>
                    )}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="desktop-nav-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-x-3 -bottom-1 h-[2px] bg-[#B84A39] dark:bg-[#D46552]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls — fixed deterministic DOM order for SSR + hydration */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 rounded-full border editorial-border bg-surface px-2.5 py-2 sm:px-3.5 sm:py-1.5 text-xs font-medium text-primary-ink hover:border-[#B84A39] dark:hover:border-[#DE6F5B] transition-colors cursor-pointer"
            aria-label="Search ATELIER"
          >
            <Search className="h-4 w-4 sm:h-3.5 sm:w-3.5 text-accent" />
            <span className="hidden sm:inline tracking-wide">Search</span>
            <kbd className="hidden lg:inline-flex items-center rounded border editorial-border bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-muted-stone">
              {shortcutLabel}
            </kbd>
          </button>
          <button
            type="button"
            onClick={onRefreshFeed}
            disabled={isRefreshing || !onRefreshFeed}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border editorial-border bg-surface text-muted-stone hover:text-primary-ink transition-colors disabled:opacity-50"
            aria-label="Refresh articles"
          >
            <RefreshCw
              className={cn("h-4 w-4", isRefreshing && "animate-spin")}
            />
          </button>
          <div className="hidden md:block">
            <SyncAccountButton syncStatus={syncStatus} />
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-full border editorial-border bg-surface px-3 py-1.5 text-xs font-medium text-primary-ink hover:border-[#B84A39]/50 transition-colors cursor-pointer"
            aria-label={
              isDarkActive
                ? "Switch to Editorial Alabaster light mode"
                : "Switch to Runway Dark Mode"
            }
          >
            {isDarkActive ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#D46552]" />
                <span className="hidden sm:inline tracking-wide">Alabaster</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#B84A39]" />
                <span className="hidden sm:inline tracking-wide">Runway Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
