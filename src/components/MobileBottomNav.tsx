"use client";

import React from "react";
import { motion } from "framer-motion";
import { Compass, Sparkles, History, LayoutGrid, Bookmark } from "lucide-react";
import type { NavTab } from "@/types";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  savedCount: number;
}

const MOBILE_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "home", label: "Home", icon: Compass },
  { id: "nift", label: "Studio", icon: Sparkles },
  { id: "archive", label: "Archive", icon: History },
  { id: "moodboard", label: "Moodboard", icon: LayoutGrid },
  { id: "saved", label: "Saved", icon: Bookmark },
];

export function MobileBottomNav({
  activeTab,
  onSelectTab,
  savedCount,
}: MobileBottomNavProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 md:hidden pointer-events-none"
      style={{
        paddingBottom: "max(0.85rem, env(safe-area-inset-bottom, 0px))",
      }}
    >
      <nav
        aria-label="Mobile Navigation"
        className="pointer-events-auto flex w-full max-w-md items-center justify-around rounded-full border border-black/10 dark:border-white/10 bg-[#F9F8F6]/82 dark:bg-[#141413]/82 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.14)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
      >
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10px] font-medium tracking-wide transition-colors cursor-pointer",
                isActive
                  ? "text-white dark:text-[#0D0D0D]"
                  : "text-muted-stone hover:text-primary-ink"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#111111] dark:bg-[#F4F2EE]"
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon className="h-4 w-4" />
                {item.id === "saved" && savedCount > 0 && (
                  <span
                    className={cn(
                      "absolute -right-2.5 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-1 text-[9px] font-bold",
                      isActive
                        ? "bg-[#B84A39] text-white"
                        : "bg-[#B84A39] text-white"
                    )}
                  >
                    {savedCount}
                  </span>
                )}
              </span>
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
