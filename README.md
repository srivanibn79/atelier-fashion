<div align="center">

# ATELIER — Fashion, Design & Industry Intelligence
https://atelier-fashion-azure.vercel.app/

**An infinite, editorial-grade fashion, textile, architecture & trend intelligence platform spanning Past History → Present Industry → Future Developments.**

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Gemini_AI-3.5_Flash--Lite-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Firebase Spark](https://img.shields.io/badge/Firebase_Spark-Optional_Sync-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

</div>

---

## Visual Tour

| **Daily Dispatch (Obsidian Dark)** | **Archive & Eras (Met Costume Institute)** |
| :---: | :---: |
| ![ATELIER Daily Dispatch in Obsidian dark theme](./public/screenshots/hero-dispatch.png) | ![ATELIER Archive and Eras Met Museum Costume Institute gallery](./public/screenshots/archive-eras.png) |
| *17 live global & Indian fashion/design RSS wire feeds, Ask Atelier universal search, and asymmetric editorial Bento cards.* | *Verified high-resolution garment photography across 6 eras via The Met Museum Open Access API v1.1 & Wikimedia Commons.* |

| **Infinite Daily Capsule (AI Edition)** | **Alabaster Light Theme & My Atelier Moodboard** |
| :---: | :---: |
| ![ATELIER Infinite Daily Capsule AI editorial synthesis](./public/screenshots/daily-capsule.png) | ![ATELIER Alabaster light theme and My Atelier Moodboard](./public/screenshots/alabaster-theme.png) |
| *AI-synthesized textile archives, house spotlights, interactive 3D lexicon flashcards, color stories, and daily studio briefs.* | *Instant zero-login Moodboard with inline Atelier Notes, color swatch pinning, JSON export/import, and optional cloud sync.* |

---

## Core Capabilities

| Module | What It Delivers | Live Data & Resilience |
| :--- | :--- | :--- |
| **Daily Dispatch** | Real-time editorial wire covering Paris, New York, London & Milan Fashion Weeks, Met Gala, Lakmé Fashion Week, craft, architecture, and future fashion-tech across 6 filterable categories. | Aggregates **17 live RSS feeds** (Vogue, BoF, WWD, NYT Fashion, Highsnobiety, Dezeen, Designboom, Wallpaper\*, Vogue India, Homegrown, AD India, and major fashion week wires) with graceful typographic fallback plates. |
| **Ask Atelier Search** | Google-grade fashion & design intelligence answering history, runway, designer, textile, and image queries with structured **Past → Present → Future** timelines and multi-image visual galleries. | Powered by **Gemini 3.5 Flash-Lite** (with 24-hour in-memory cache & 700ms debounce) paired in parallel with **Wikipedia**, **Openverse**, **Wikimedia Commons**, **The Met API**, and **Google News RSS**. Silently falls back on `429` rate limits with zero error banners. |
| **Daily Capsule** | Infinite daily creative briefing featuring a heritage or bio-fabricated textile study, pioneering house spotlight, flip-to-reveal **3D Lexicon flashcard**, 4-swatch color story, and 25-minute studio brief. | Generates fresh capsules on demand via `/api/capsule` with a 24-hour date cache and a curated 120-entry studio archive fallback when offline or unkeyed. |
| **Archive & Eras** | Curated costume history explorer spanning **18th Century**, **19th Century**, **1920s**, **1950s**, **1990s**, and **Indian Textiles**, paired with a **2026–2028 Future Signals** horizon strip. | Queries **The Met Museum Open Access API v1.1** in polite batches, strictly filters out empty-image records until 12–16 verified photographs load, supplements post-1924 eras with Wikimedia Commons, and includes an allowlisted `/api/image-proxy` fallback. |
| **My Atelier Moodboard** | Personal visual research workspace to pin articles, garments, color stories, and lexicon cards, write inline **Atelier Notes**, manage a **Read Later** queue, and toggle between **Obsidian Dark** and **Alabaster Light** themes. | **Guest-first by default** (instant `localStorage`, zero signup required), full **JSON Export / Import** portability, plus optional one-click **Google Sign-In** for cross-device Firebase Spark cloud sync. |

---

## Hybrid Privacy-First Storage Architecture

ATELIER is designed so anyone can browse, search, pin references, and write studio notes **immediately with zero account friction**, while optionally upgrading to cross-device cloud sync on the Firebase Spark free tier.

```mermaid
flowchart LR
    U["Designer / Researcher"] --> UI["ATELIER Web & PWA Client"]

    subgraph GuestMode["Guest Mode (Default · Zero Login)"]
        LS["Browser localStorage<br/>atelier.saved_items.v1"]
        JSON["Portable JSON<br/>Export / Import"]
        LS <--> JSON
    end

    subgraph CloudMode["Optional Cloud Sync (Firebase Spark Free Tier)"]
        AUTH["Firebase Auth<br/>Google Sign-In Popup"]
        MERGE["First-Sign-In Auto-Merge<br/>Union by Item ID"]
        FS["Cloud Firestore<br/>users/{uid}/savedItems/{itemId}"]
        GUARD["Spark Quota Guard<br/>Silent Local Fallback"]
        AUTH --> MERGE --> FS
        FS -. "Quota / Offline" .-> GUARD
    end

    UI -->|"Instant Read & Write"| LS
    UI -->|"Optional Click: Sync / Sign in"| AUTH
    LS -->|"Seamless Local Upload"| MERGE
    FS -->|"Real-Time Cross-Device Sync"| UI
    GUARD -->|"Zero Data Loss"| LS
```

---

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (App Router) & React 19 | Server/API routes, SSR-safe hydration, and PWA metadata |
| **Language** | TypeScript 5 | End-to-end typed models for feeds, capsules, museum objects, and moodboards |
| **Styling & Typography** | Tailwind CSS v4, Playfair Display, Inter | Luxury print-editorial typography with Obsidian Dark & Alabaster Light tokens |
| **Motion & Scroll** | Framer Motion, Lenis, Lucide Icons | Tactile 3D lexicon card flips, modal transitions, and smooth editorial scrolling |
| **AI Intelligence** | `@google/genai` (`gemini-3.5-flash-lite`) | Structured synthesis for Ask Atelier search, infinite Daily Capsules, and Future Signals |
| **Open Cultural APIs** | The Met Museum v1.1, Wikimedia Commons, Openverse, Wikipedia, 17 RSS Feeds | Verified archival garment photography, multi-image galleries, and real-time industry wires |
| **Optional Cloud Sync** | Firebase Auth & Cloud Firestore (Modular Web SDK) | Optional Google Sign-In, first-login auto-merge, and offline-resilient moodboard sync |

---

## API Routes Overview

| Endpoint | Purpose |
| :--- | :--- |
| `GET /api/feed` | Fetches, deduplicates, categorizes, and caches 17 global & Indian fashion/design RSS feeds. |
| `GET /api/search?q=<query>` | Runs parallel AI synthesis (24h cached), Wikimedia/Openverse multi-image search, Wikipedia context, Met artifacts, and Google News RSS. |
| `GET /api/capsule` | Generates or returns the cached daily AI Studio Capsule (supports `?seed=` for infinite exploration). |
| `GET /api/archive?era=<era>` | Queries The Met Museum Costume Institute v1.1 API with strict non-empty image filtering and Wikimedia supplementation. |
| `GET /api/future` | Delivers 2026–2028 fashion-tech & bio-material intelligence alongside live future-textile RSS signals. |
| `GET /api/image-proxy?url=<url>` | Strict host-allowlisted image proxy fallback (`images.metmuseum.org`, `upload.wikimedia.org`, `api.openverse.org`) to prevent hotlink failures. |

---

## Environment Variables

Copy `.env.example` to `.env.local`. **Every variable is optional** — ATELIER runs out of the box in zero-config Guest Mode with live RSS feeds, The Met Museum archives, Wikipedia, and Openverse.

| Variable | Required | Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Optional | Enables Gemini 3.5 Flash-Lite answers in `/api/search`, infinite AI Daily Capsules in `/api/capsule`, and AI forecasts in `/api/future`. Automatically falls back on missing key or `429` limits. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Optional | Firebase Web App API key for optional Google Sign-In & Firestore sync. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Optional | Firebase Auth domain (`<project-id>.firebaseapp.com`). |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Optional | Firebase project identifier. |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Optional | Firebase storage bucket (`<project-id>.firebasestorage.app`). |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Optional | Firebase Cloud Messaging sender ID. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Optional | Firebase Web App ID. |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Optional | Optional Google Analytics measurement ID. |

> **Security Note:** Never commit `.env.local` or live API keys. `.gitignore` automatically excludes `.env`, `.env.local`, and `.env*.local`.

---

## Quickstart

```bash
# 1. Clone the repository
git clone https://github.com/srivanibn79/atelier-fashion.git
cd atelier-fashion

# 2. Install dependencies
npm install

# 3. (Optional) Configure Gemini AI and/or Firebase Spark credentials
cp .env.example .env.local

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Deployment

```bash
npm run build
npm run start
```

To deploy on **Vercel**, import `srivanibn79/atelier-fashion`, add any optional keys from `.env.example` under **Project Settings → Environment Variables**, and deploy with zero extra configuration.

---

<div align="center">
  <sub>Curated & engineered for designers, textile researchers, and fashion futurists.</sub>
</div>
