"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { AtelierLogo } from "./AtelierLogo";

const GITHUB_REPO_URL = "https://github.com/srivanibn79/atelier-fashion";

export function EditorialFooter() {
  return (
    <footer
      aria-label="Editorial Colophon"
      className="border-t editorial-border bg-surface/60 transition-colors duration-300"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-10">
        {/* Masthead & Wire Credits */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <AtelierLogo className="h-7 w-5.5" />
              <p className="font-serif text-2xl font-semibold tracking-[0.16em] text-primary-ink">
                ATELIER
              </p>
            </div>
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

        {/* Subtle Hairline Divider */}
        <div className="my-7 h-px w-full bg-black/[0.08] dark:bg-white/[0.09]" />

        {/* Understated Editorial Colophon */}
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="inline-flex items-center gap-3.5">
            <img
              src="/creator-srivani.jpg"
              alt="Srivani B N"
              width={44}
              height={44}
              loading="lazy"
              className="h-11 w-11 shrink-0 rounded-full object-cover object-[50%_20%] border editorial-border ring-1 ring-black/[0.06] dark:ring-white/[0.12] shadow-sm"
            />

            <div className="text-left">
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-muted-stone leading-none">
                Curated &amp; Built By
              </p>
              <p className="mt-1 font-serif text-[17px] font-semibold tracking-[0.03em] text-primary-ink leading-tight">
                Srivani B N
              </p>
            </div>

            <span
              aria-hidden="true"
              className="mx-1 h-7 w-px bg-black/[0.09] dark:bg-white/[0.11]"
            />

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View ATELIER source repository on GitHub"
              className="group inline-flex items-center gap-1.5 rounded-full border editorial-border bg-canvas/70 px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] text-muted-stone transition-colors hover:border-[#B84A39]/55 hover:text-primary-ink dark:hover:border-[#DE6F5B]/60"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-3.5 w-3.5 fill-current"
              >
                <path d="M12 .5C5.648.5.5 5.648.5 12c0 5.084 3.292 9.396 7.86 10.918.575.106.785-.25.785-.555 0-.274-.01-1.001-.015-1.964-3.197.694-3.872-1.54-3.872-1.54-.522-1.328-1.276-1.682-1.276-1.682-1.044-.713.079-.699.079-.699 1.154.081 1.761 1.185 1.761 1.185 1.026 1.758 2.692 1.25 3.348.956.104-.743.402-1.25.731-1.538-2.552-.29-5.236-1.276-5.236-5.68 0-1.255.448-2.281 1.184-3.085-.119-.291-.513-1.46.112-3.044 0 0 .966-.309 3.164 1.179a11.02 11.02 0 0 1 2.88-.387c.977.004 1.961.132 2.88.387 2.196-1.488 3.161-1.179 3.161-1.179.627 1.584.233 2.753.114 3.044.737.804 1.182 1.83 1.182 3.085 0 4.415-2.688 5.387-5.248 5.672.413.356.781 1.058.781 2.132 0 1.54-.014 2.782-.014 3.16 0 .308.207.667.791.554C20.212 21.392 23.5 17.082 23.5 12 23.5 5.648 18.352.5 12 .5Z" />
              </svg>
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent group-hover:opacity-100" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
