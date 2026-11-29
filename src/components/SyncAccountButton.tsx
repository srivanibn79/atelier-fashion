"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { SyncStatus } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface SyncAccountButtonProps {
  syncStatus: SyncStatus;
  className?: string;
}

export function SyncAccountButton({
  syncStatus,
  className,
}: SyncAccountButtonProps) {
  const { user, signInWithGoogle, signOutUser } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // Deterministic SSR + first-paint output when signed out (zero hydration mismatch)
  if (!mounted || !user) {
    return (
      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border editorial-border bg-surface px-3 py-1.5 text-xs font-medium text-primary-ink hover:border-[#B84A39] dark:hover:border-[#DE6F5B] transition-colors cursor-pointer",
          className
        )}
        aria-label="Sync or Sign in with Google"
      >
        <Cloud className="h-3.5 w-3.5 text-accent" />
        <span className="tracking-wide">Sync / Sign in</span>
      </button>
    );
  }

  const initials = (user.displayName || user.email || "A")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const statusLabel =
    syncStatus === "syncing"
      ? "Syncing"
      : syncStatus === "paused"
        ? "Local"
        : "Synced";

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border editorial-border bg-surface py-1 pl-1.5 pr-2.5 text-xs font-medium text-primary-ink hover:border-[#B84A39]/60 transition-colors cursor-pointer"
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label="Account and cloud sync menu"
      >
        {user.photoURL && !avatarFailed ? (
          <img
            src={user.photoURL}
            alt={user.displayName || "Account avatar"}
            referrerPolicy="no-referrer"
            onError={() => setAvatarFailed(true)}
            className="h-6 w-6 rounded-full object-cover border editorial-border"
          />
        ) : (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] dark:bg-[#F4F2EE] text-[10px] font-semibold text-white dark:text-[#0D0D0D]">
            {initials}
          </span>
        )}

        <span className="inline-flex items-center gap-1 text-[11px] font-medium">
          {syncStatus === "syncing" ? (
            <Loader2 className="h-3 w-3 animate-spin text-accent" />
          ) : syncStatus === "paused" ? (
            <CloudOff className="h-3 w-3 text-amber-600 dark:text-amber-400" />
          ) : (
            <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
          )}
          <span>{statusLabel}</span>
        </span>
        <ChevronDown className="h-3 w-3 text-muted-stone" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border editorial-border bg-surface shadow-[0_16px_40px_rgba(0,0,0,0.16)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)] z-50"
        >
          <div className="border-b editorial-border px-4 py-3">
            <p className="truncate text-xs font-semibold text-primary-ink">
              {user.displayName || "Atelier Member"}
            </p>
            {user.email && (
              <p className="truncate text-[11px] text-muted-stone">
                {user.email}
              </p>
            )}
            <p className="mt-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-stone">
              {syncStatus === "paused"
                ? "Saved locally · cloud sync paused"
                : "Cloud Moodboard sync active"}
            </p>
          </div>
          <div className="p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                void signOutUser();
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-primary-ink hover:bg-subtle hover:text-accent transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
