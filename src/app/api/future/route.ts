import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import Parser from "rss-parser";
import {
  estimateReadingTime,
  pickEditorialTone,
  stableId,
  stripHtml,
  truncateText,
} from "@/lib/utils";
import type { Article, FutureApiResponse, FutureSignal } from "@/types";

export const revalidate = 3600;

type NewsItem = {
  title?: string;
  link?: string;
  pubDate?: string;
  isoDate?: string;
  contentSnippet?: string;
  summary?: string;
  source?: string | { _: string };
};

const parser = new Parser<Record<string, unknown>, NewsItem>({
  timeout: 6000,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    Accept:
      "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
  },
  customFields: {
    item: [["source", "source"]],
  },
});

const CURATED_FUTURE_SIGNALS: FutureSignal[] = [
  {
    id: "future-bio-01",
    title: "Next-Gen Mycelium & Bacterial Cellulose Leathers",
    horizon: "2026–2028",
    pillar: "Bio-Materials",
    summary:
      "Luxury leather goods ateliers are scaling fungal mycelium sheets, agricultural waste leathers, and lab-grown collagen that match calfskin tensile strength at a fraction of the carbon footprint.",
    keyInnovators: ["Stella McCartney", "MycoWorks", "Modern Meadow", "Bio-fabricated leather"],
  },
  {
    id: "future-ai-02",
    title: "Generative Pattern Engineering & Digital Twins",
    horizon: "2026–2027",
    pillar: "AI & 3D Design",
    summary:
      "3D cloth simulation (CLO3D) and AI-assisted zero-waste marker nesting are cutting physical sample rounds by up to 60%, letting independent studios prototype complex drapes before cutting a single meter of cloth.",
    keyInnovators: ["CLO3D", "Iris van Herpen", "Zero-Waste Patterning", "3D Printed Fashion"],
  },
  {
    id: "future-circ-03",
    title: "Digital Product Passports & Fiber-to-Fiber Recycling",
    horizon: "2027 Mandate",
    pillar: "Circular Textiles",
    summary:
      "Upcoming EU Digital Product Passports (DPP) and enzymatic textile-to-textile recycling are transforming blended-fiber waste back into virgin-grade cellulosic and polyester yarns.",
    keyInnovators: ["Digital Product Passport", "Circ", "Renewcell", "Circular Fashion"],
  },
  {
    id: "future-fcst-04",
    title: "2027 Aesthetic Shift: Tactile Craft Meets Bio-Futurism",
    horizon: "SS27 / AW27",
    pillar: "Season Forecast",
    summary:
      "Global trend agencies point to a convergence of raw undyed handlooms (Kala cotton, wild Tussar, linen) paired with kinetic laser-cut pleating, mineral algae dyes, and modular climate-adaptive silhouettes.",
    keyInnovators: ["Kala Cotton", "Algae Dye", "Issey Miyake", "Quiet Craft"],
  },
];

const FUTURE_RSS_QUERIES = [
  {
    label: "Bio-Materials",
    url: "https://news.google.com/rss/search?q=mycelium+leather+OR+biomaterial+textile+OR+sustainable+fabric+fashion&hl=en-US&gl=US&ceid=US:en",
  },
  {
    label: "Fashion-Tech & AI",
    url: "https://news.google.com/rss/search?q=AI+fashion+design+OR+3D+printed+couture+OR+digital+product+passport+fashion&hl=en-US&gl=US&ceid=US:en",
  },
  {
    label: "Circular Fashion",
    url: "https://news.google.com/rss/search?q=circular+textiles+OR+textile+recycling+luxury+fashion+2027&hl=en-US&gl=US&ceid=US:en",
  },
];

let futureCache: { data: FutureApiResponse; expiresAt: number } | null = null;
const CACHE_TTL_MS = 60 * 60 * 1000;

async function fetchFutureArticles(): Promise<Article[]> {
  const results = await Promise.allSettled(
    FUTURE_RSS_QUERIES.map(async (feed) => {
      const parsed = await Promise.race([
        parser.parseURL(feed.url),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Future RSS timeout")), 5500)
        ),
      ]);
      const items = (parsed.items || []).slice(0, 5);
      const out: Article[] = [];
      for (const item of items) {
        const fullTitle = stripHtml(item.title);
        const link = item.link?.trim();
        if (!fullTitle || !link) continue;

        let sourceName =
          typeof item.source === "string"
            ? stripHtml(item.source)
            : stripHtml(item.source?._);
        let cleanTitle = fullTitle;
        const dashIdx = fullTitle.lastIndexOf(" - ");
        if (dashIdx > 15) {
          const trailing = fullTitle.slice(dashIdx + 3).trim();
          if (!sourceName && trailing.length < 48) sourceName = trailing;
          if (trailing.length < 48) cleanTitle = fullTitle.slice(0, dashIdx).trim();
        }
        if (!sourceName) sourceName = "Future Wire";

        const rawSummary = stripHtml(item.contentSnippet || item.summary);
        const isDup =
          !rawSummary ||
          (rawSummary
            .toLowerCase()
            .startsWith(cleanTitle.toLowerCase().slice(0, 30)) &&
            rawSummary.length < cleanTitle.length + 45);

        const publishedRaw = item.isoDate || item.pubDate;
        const parsedDate = publishedRaw ? new Date(publishedRaw) : new Date();

        out.push({
          id: stableId(`future-${link}`),
          title: cleanTitle,
          summary: truncateText(
            isDup
              ? `Emerging industry intelligence from ${sourceName} tracking ${feed.label.toLowerCase()} innovations.`
              : rawSummary,
            230
          ),
          url: link,
          source: sourceName,
          sourceGroup: "Future & Fashion-Tech",
          category:
            feed.label === "Fashion-Tech & AI"
              ? "Design & Architecture"
              : "Sustainability & Tech",
          publishedAt: Number.isNaN(parsedDate.getTime())
            ? new Date().toISOString()
            : parsedDate.toISOString(),
          tags: [feed.label, sourceName, "Future"],
          readingTimeMinutes: estimateReadingTime(cleanTitle),
          accentTone: pickEditorialTone(`${feed.label}-${cleanTitle}`),
        });
      }
      return out;
    })
  );

  const seen = new Set<string>();
  const merged: Article[] = [];
  for (const res of results) {
    if (res.status === "fulfilled") {
      for (const a of res.value) {
        const key = a.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 48);
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(a);
        }
      }
    }
  }
  return merged
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 12);
}

async function generateAiFutureSignals(): Promise<FutureSignal[] | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  const attempts: Array<{ model: string; grounded: boolean }> = [
    { model: "gemini-3.5-flash-lite", grounded: true },
    { model: "gemini-3.5-flash-lite", grounded: false },
    { model: "gemini-3.8-flash", grounded: false },
  ];
  for (const { model: modelName, grounded } of attempts) {
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: modelName,
          contents:
            "Generate 4 crisp, research-backed fashion futurist intelligence briefings for late 2026 through 2028 covering: 1) Bio-Materials, 2) AI & 3D Design, 3) Circular Textiles, 4) Season Forecast. Return ONLY a JSON array of 4 objects with keys: title, horizon, pillar (one of 'Bio-Materials' | 'AI & 3D Design' | 'Circular Textiles' | 'Season Forecast'), summary (2 sentences), keyInnovators (array of 3-4 clickable brand/material names).",
          config: grounded
            ? { tools: [{ googleSearch: {} }], temperature: 0.4 }
            : { responseMimeType: "application/json", temperature: 0.4 },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Future AI timeout")), 8500)
        ),
      ]);
      const raw = response.text?.trim();
      if (!raw) continue;
      const match = raw.match(/\[[\s\S]*\]/);
      if (!match) continue;
      const arr = JSON.parse(match[0]) as Array<Partial<FutureSignal>>;
      if (Array.isArray(arr) && arr.length >= 4) {
        const validPillars: FutureSignal["pillar"][] = [
          "Bio-Materials",
          "AI & 3D Design",
          "Circular Textiles",
          "Season Forecast",
        ];
        return arr.slice(0, 4).map((item, idx) => ({
          id: `ai-future-${idx}`,
          title: stripHtml(item.title) || CURATED_FUTURE_SIGNALS[idx].title,
          horizon: stripHtml(item.horizon) || "2026–2028",
          pillar: validPillars.includes(item.pillar as FutureSignal["pillar"])
            ? (item.pillar as FutureSignal["pillar"])
            : validPillars[idx],
          summary: stripHtml(item.summary) || CURATED_FUTURE_SIGNALS[idx].summary,
          keyInnovators: Array.isArray(item.keyInnovators)
            ? item.keyInnovators.map((x) => stripHtml(String(x))).slice(0, 4)
            : CURATED_FUTURE_SIGNALS[idx].keyInnovators,
        }));
      }
    } catch {
      // Fallback to next model
    }
  }
  return null;
}

export async function GET() {
  if (futureCache && Date.now() < futureCache.expiresAt) {
    return NextResponse.json(futureCache.data, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  }

  const [aiSignals, articles] = await Promise.all([
    generateAiFutureSignals(),
    fetchFutureArticles(),
  ]);

  const payload: FutureApiResponse = {
    signals: aiSignals || CURATED_FUTURE_SIGNALS,
    articles,
    generatedBy: aiSignals ? "ai" : "curated",
    fetchedAt: new Date().toISOString(),
  };

  futureCache = {
    data: payload,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
    },
  });
}
