import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import Parser from "rss-parser";
import {
  DAILY_COLOR_PROMPTS,
  DESIGNER_SPOTLIGHTS,
  FASHION_TERMS,
  INDIAN_CRAFTS,
} from "@/data/niftCapsuleData";
import { searchMetCostumeInstitute } from "@/lib/metMuseum";
import {
  estimateReadingTime,
  pickEditorialTone,
  stableId,
  stripHtml,
  truncateText,
} from "@/lib/utils";
import type {
  Article,
  ArticleCategory,
  AtelierAnswer,
  CitationSource,
  MetArtifact,
  NiftSearchMatches,
  SearchApiResponse,
  SearchImage,
  WikiSpotlight,
} from "@/types";

type GoogleNewsItem = {
  title?: string;
  link?: string;
  pubDate?: string;
  isoDate?: string;
  content?: string;
  contentSnippet?: string;
  summary?: string;
  source?: string | { _: string };
  "media:content"?: { $?: { url?: string } } | Array<{ $?: { url?: string } }>;
};

const parser = new Parser<Record<string, unknown>, GoogleNewsItem>({
  timeout: 6500,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    Accept:
      "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
  },
  customFields: {
    item: [
      ["source", "source"],
      ["media:content", "media:content", { keepArray: true }],
    ],
  },
});

const SEARCH_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24-hour TTL for identical queries
const searchCache = new Map<
  string,
  { data: SearchApiResponse; expiresAt: number }
>();

const STOP_WORDS = new Set([
  "what",
  "who",
  "where",
  "when",
  "why",
  "how",
  "is",
  "are",
  "was",
  "were",
  "the",
  "a",
  "an",
  "and",
  "or",
  "of",
  "in",
  "on",
  "to",
  "for",
  "with",
  "by",
  "about",
  "between",
  "difference",
  "differences",
  "vs",
  "versus",
  "compare",
  "designed",
  "designer",
  "design",
  "made",
  "created",
  "wore",
  "wear",
  "wearing",
  "tell",
  "me",
  "explain",
  "define",
  "meaning",
  "does",
  "do",
  "did",
  "history",
  "evolution",
  "future",
  "top",
  "image",
  "images",
  "photo",
  "photos",
  "picture",
  "pictures",
  "pic",
  "pics",
  "gallery",
]);

function normalizeText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function detectVisualQuery(raw: string): {
  isVisualQuery: boolean;
  cleanQuery: string;
} {
  const isVisualQuery =
    /\b(image|images|photo|photos|picture|pictures|pic|pics|look|looks|gallery|outfit)\b/i.test(
      raw
    );
  const cleaned = raw
    .replace(
      /\b(image|images|photo|photos|picture|pictures|pic|pics|gallery)\b/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
  return {
    isVisualQuery,
    cleanQuery: cleaned.length >= 2 ? cleaned : raw.trim(),
  };
}

function isQuestionQuery(query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  const wordCount = trimmed.split(/\s+/).length;
  return (
    wordCount >= 4 ||
    /^(who|what|why|how|where|when|which|explain|compare|difference|history|evolution|future|top|is|are|does|did)\b/.test(
      trimmed
    ) ||
    trimmed.endsWith("?")
  );
}

function extractCoreKeywords(query: string): string {
  const words = normalizeText(query)
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter(
      (w) => w.length > 1 && !STOP_WORDS.has(w) && !/^20\d{2}$/.test(w)
    );
  return words.join(" ") || query.trim();
}

function pickMetSearchKeyword(query: string): string {
  const lower = normalizeText(query);
  const directTerms = [
    "brocade",
    "sari",
    "saree",
    "shawl",
    "ikat",
    "velvet",
    "silk",
    "lace",
    "embroidery",
    "kimono",
    "corset",
    "gown",
    "dress",
    "jacket",
    "coat",
    "leather",
    "textile",
    "dior",
    "chanel",
    "balenciaga",
    "vionnet",
    "schiaparelli",
    "mcqueen",
    "miyake",
  ];
  for (const term of directTerms) {
    if (lower.includes(term)) return term === "saree" ? "sari" : term;
  }
  return extractCoreKeywords(query).split(" ")[0] || query;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/* ==================== LIVE IMAGE GALLERY FETCHERS ==================== */

interface WikimediaPage {
  pageid?: number;
  title?: string;
  imageinfo?: Array<{
    url?: string;
    thumburl?: string;
    descriptionurl?: string;
    mime?: string;
    extmetadata?: {
      Artist?: { value?: string };
      LicenseShortName?: { value?: string };
      ImageDescription?: { value?: string };
      ObjectName?: { value?: string };
    };
  }>;
}

async function queryWikimediaCommons(q: string): Promise<SearchImage[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=filetype:bitmap+${encodeURIComponent(
      q
    )}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=600&format=json&origin=*`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "AtelierFashionPWA/1.0 (https://atelier.local)",
        Accept: "application/json",
      },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: { pages?: Record<string, WikimediaPage> };
    };
    const pages = Object.values(data?.query?.pages || {});
    const out: SearchImage[] = [];

    for (const p of pages) {
      const info = p.imageinfo?.[0];
      const thumb = info?.thumburl || info?.url;
      const full = info?.url || thumb;
      if (!thumb || !full) continue;
      if (info?.mime && !info.mime.startsWith("image/")) continue;
      if (/\.svg(\?|$)/i.test(full) || /\.tif(\?|$)/i.test(full)) continue;

      const rawTitle =
        stripHtml(info?.extmetadata?.ObjectName?.value) ||
        stripHtml((p.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "").replace(/_/g, " "));
      const creator = stripHtml(info?.extmetadata?.Artist?.value).slice(0, 60);
      const license = stripHtml(info?.extmetadata?.LicenseShortName?.value);

      out.push({
        id: stableId(`wm-${full}`),
        title: truncateText(rawTitle || q, 78),
        thumbnailUrl: thumb,
        fullUrl: full,
        sourceName: "Wikimedia Commons",
        creator: creator || undefined,
        sourceUrl:
          info?.descriptionurl ||
          `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title || "")}`,
        license: license || "CC",
      });
    }
    return out;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWikimediaImages(cleanQuery: string): Promise<SearchImage[]> {
  const direct = await queryWikimediaCommons(cleanQuery);
  if (direct.length >= 3) return direct;

  // Broaden slightly to top 2 core subject words if ultra-specific phrase had few CC hits
  const broader = extractCoreKeywords(cleanQuery)
    .split(" ")
    .slice(0, 2)
    .join(" ");
  if (broader && broader.toLowerCase() !== cleanQuery.toLowerCase()) {
    const fallback = await queryWikimediaCommons(broader);
    return [...direct, ...fallback].slice(0, 8);
  }
  return direct;
}

interface OpenverseItem {
  id?: string;
  title?: string;
  url?: string;
  thumbnail?: string;
  creator?: string;
  foreign_landing_url?: string;
  license?: string;
}

async function queryOpenverse(q: string): Promise<SearchImage[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
      q
    )}&page_size=8`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "AtelierFashionPWA/1.0 (https://atelier.local)",
        Accept: "application/json",
      },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: OpenverseItem[] };
    const results = data?.results || [];
    const out: SearchImage[] = [];

    for (const item of results) {
      const thumb = item.thumbnail || item.url;
      const full = item.url || thumb;
      if (!thumb || !full || !thumb.startsWith("http")) continue;

      out.push({
        id: stableId(`ov-${item.id || full}`),
        title: truncateText(stripHtml(item.title) || q, 78),
        thumbnailUrl: thumb,
        fullUrl: full,
        sourceName: "Openverse",
        creator: stripHtml(item.creator) || undefined,
        sourceUrl: item.foreign_landing_url || full,
        license: item.license ? `CC ${item.license.toUpperCase()}` : "Open License",
      });
    }
    return out;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchOpenverseImages(cleanQuery: string): Promise<SearchImage[]> {
  const direct = await queryOpenverse(cleanQuery);
  if (direct.length >= 3) return direct;

  const broader = extractCoreKeywords(cleanQuery)
    .split(" ")
    .slice(0, 2)
    .join(" ");
  if (broader && broader.toLowerCase() !== cleanQuery.toLowerCase()) {
    const fallback = await queryOpenverse(broader);
    return [...direct, ...fallback].slice(0, 8);
  }
  return direct;
}

function mergeVisualGallery(
  openverse: SearchImage[],
  wikimedia: SearchImage[],
  metArtifacts: MetArtifact[]
): SearchImage[] {
  const metImages: SearchImage[] = metArtifacts
    .filter((a) => a.imageUrl.startsWith("http"))
    .map((a) => ({
      id: `met-img-${a.objectID}`,
      title: `${a.title} (${a.objectDate})`,
      thumbnailUrl: a.imageUrl,
      fullUrl: a.highResImageUrl || a.imageUrl,
      sourceName: "The Met Museum",
      creator:
        a.artistDisplayName !== "House / Maker Unknown"
          ? a.artistDisplayName
          : a.culture,
      sourceUrl: a.objectURL,
      license: "CC0 Public Domain",
    }));

  // Interleave Openverse, Wikimedia, and Met Museum for rich visual diversity
  const interleaved: SearchImage[] = [];
  const maxLen = Math.max(openverse.length, wikimedia.length, metImages.length);
  for (let i = 0; i < maxLen; i++) {
    if (openverse[i]) interleaved.push(openverse[i]);
    if (wikimedia[i]) interleaved.push(wikimedia[i]);
    if (metImages[i]) interleaved.push(metImages[i]);
  }

  const seen = new Set<string>();
  const deduped: SearchImage[] = [];
  for (const img of interleaved) {
    const key = img.fullUrl.split("?")[0].toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(img);
    }
  }
  return deduped.slice(0, 12);
}

/* ==================== LOCAL DAILY CAPSULE SEARCH ==================== */

function searchLocalCapsule(query: string): NiftSearchMatches {
  const normQuery = normalizeText(query);
  const meaningfulTokens = normQuery
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));

  const matchesEntity = (primaryName: string, fields: string[]): boolean => {
    const normPrimary = normalizeText(primaryName);
    const primaryWords = normPrimary
      .split(/[\s()-]+/)
      .filter((w) => w.length > 2);

    if (normPrimary.length >= 3 && normQuery.includes(normPrimary)) return true;
    const joined = normalizeText(fields.join(" "));
    if (normQuery.length >= 2 && joined.includes(normQuery)) return true;

    if (
      primaryWords.length >= 2 &&
      primaryWords.every((w) => normQuery.includes(w))
    ) {
      return true;
    }

    if (
      meaningfulTokens.length >= 1 &&
      meaningfulTokens.length <= 3 &&
      meaningfulTokens.every((t) => joined.includes(t))
    ) {
      return true;
    }

    return false;
  };

  return {
    crafts: INDIAN_CRAFTS.filter((c) =>
      matchesEntity(c.name.split("(")[0].trim(), [
        c.name,
        c.originState,
        c.region,
        c.technique,
        c.keyMotifs.join(" "),
        c.niftTip,
      ])
    ).slice(0, 4),
    designers: DESIGNER_SPOTLIGHTS.filter((d) =>
      matchesEntity(d.name, [
        d.name,
        d.label,
        d.origin,
        d.signatureStyle,
        d.milestone,
        d.notableWork,
        d.niftNote,
      ])
    ).slice(0, 4),
    terms: FASHION_TERMS.filter((t) =>
      matchesEntity(t.term.split("(")[0].trim(), [
        t.term,
        t.category,
        t.definition,
        t.example,
        t.catTip,
      ])
    ).slice(0, 4),
    palettes: DAILY_COLOR_PROMPTS.filter((p) =>
      matchesEntity(p.title, [
        p.title,
        p.seasonMood,
        p.sketchPrompt,
        p.swatches.map((s) => s.name).join(" "),
      ])
    ).slice(0, 3),
  };
}

/* ==================== WIKIPEDIA & DUCKDUCKGO ==================== */

interface WikiSummaryRaw {
  type?: string;
  title?: string;
  description?: string;
  extract?: string;
  thumbnail?: { source?: string };
  content_urls?: { desktop?: { page?: string } };
}

interface WikiSearchHit {
  title: string;
  snippet: string;
}

interface DdgResult {
  heading?: string;
  abstractText?: string;
  answer?: string;
  abstractUrl?: string;
  imageUrl?: string;
}

async function fetchWikiSummaryByTitle(
  title: string
): Promise<WikiSummaryRaw | null> {
  const slug = title.trim().replace(/\s+/g, "_");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent": "AtelierFashionPWA/1.0 (https://atelier.local)",
          Accept: "application/json",
        },
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as WikiSummaryRaw;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWikiFullTextSearch(
  query: string
): Promise<WikiSearchHit[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query
      )}&srprop=snippet&format=json&srlimit=4`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent": "AtelierFashionPWA/1.0 (https://atelier.local)",
          Accept: "application/json",
        },
      }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as {
      query?: { search?: Array<{ title?: string; snippet?: string }> };
    };
    return (json?.query?.search || [])
      .filter((item) => item.title)
      .map((item) => ({
        title: stripHtml(item.title),
        snippet: stripHtml(item.snippet),
      }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchDuckDuckGoAnswer(query: string): Promise<DdgResult | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(
        query
      )}&format=json&no_html=1&skip_disambig=1`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent": "AtelierFashionPWA/1.0 (https://atelier.local)",
          Accept: "application/json",
        },
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      Heading?: string;
      AbstractText?: string;
      Answer?: string;
      AbstractURL?: string;
      Image?: string;
      RelatedTopics?: Array<{ Text?: string; FirstURL?: string }>;
    };

    const abstractText =
      stripHtml(data.Answer) ||
      stripHtml(data.AbstractText) ||
      stripHtml(data.RelatedTopics?.[0]?.Text);

    if (!abstractText) return null;

    const img =
      data.Image && data.Image.startsWith("/")
        ? `https://duckduckgo.com${data.Image}`
        : data.Image && data.Image.startsWith("http")
          ? data.Image
          : undefined;

    return {
      heading: stripHtml(data.Heading) || undefined,
      abstractText,
      answer: stripHtml(data.Answer) || undefined,
      abstractUrl: data.AbstractURL || data.RelatedTopics?.[0]?.FirstURL,
      imageUrl: img,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/* ==================== GEMINI DEEP DESIGN CONTEXT ENGINE ==================== */

async function fetchGeminiGroundedAnswer(
  query: string
): Promise<AtelierAnswer | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  const attempts: Array<{ model: string; grounded: boolean }> = [
    { model: "gemini-3.5-flash-lite", grounded: true },
    { model: "gemini-3.5-flash-lite", grounded: false },
    { model: "gemini-3.8-flash", grounded: false },
  ];

  const systemInstruction = `You are ATELIER's senior Fashion & Design Historian, Textile Archivist, and Runway Analyst.
Always lead with CONCRETE, FACTUAL, DESIGN-LEVEL SPECIFICS—never generic filler.
Include exact designer/couturier names, houses, specific garments (covering ALL ceremonies/looks when multiple exist), exact fabrics & weaves (e.g., Kanjeevaram silk, zardozi, tilla embroidery, silk gazar), iconic inscriptions or styling credits, exact years/collections, and silhouettes.
For example, for Deepika Padukone's wedding dress, explicitly detail BOTH her Lake Como (Nov 2018) Sabyasachi Mukherjee red zardozi/tilla Sindhi lehenga featuring the Sanskrit blessing "Sada Saubhagyavati Bhava" woven on the veil AND her K. Radharaman / House of Angadi Advaya gold-and-vermilion Kanjeevaram silk sari for the Konkani ceremony.
Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "title": "Specific 3-7 word editorial headline",
  "answer": "Concrete, detail-rich 3-5 sentence answer naming exact designers, textiles, embroidery/construction techniques, dates, collections, and styling specifics",
  "timeline": {
    "past": "1 specific sentence on historical craft origin or archival precedent",
    "present": "1 specific sentence on current runway, cultural, or industry impact",
    "future": "1 specific sentence on emerging craft, material, or styling direction"
  },
  "highlights": ["3 to 5 clickable entity names: designers, houses, textiles, techniques, or events"]
}`;

  for (const { model: modelName, grounded } of attempts) {
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: modelName,
          contents: query,
          config: grounded
            ? {
                systemInstruction,
                tools: [{ googleSearch: {} }],
                temperature: 0.2,
              }
            : {
                systemInstruction,
                responseMimeType: "application/json",
                temperature: 0.2,
              },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`${modelName} timeout`)), 9000)
        ),
      ]);

      const rawText = response.text?.trim();
      if (!rawText) continue;

      const candidates = response.candidates as
        | Array<{
            groundingMetadata?: {
              groundingChunks?: Array<{
                web?: { uri?: string; title?: string };
              }>;
            };
          }>
        | undefined;

      const groundingChunks =
        candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const citations: CitationSource[] = [];
      const seenUrls = new Set<string>();
      for (const chunk of groundingChunks) {
        const uri = chunk?.web?.uri;
        if (uri && uri.startsWith("http") && !seenUrls.has(uri)) {
          seenUrls.add(uri);
          citations.push({
            title: stripHtml(chunk.web?.title) || extractDomain(uri),
            url: uri,
            domain: extractDomain(uri),
          });
        }
      }

      const sourceLabel = grounded
        ? `Atelier AI · ${modelName} + Google Search`
        : `Atelier AI · ${modelName}`;

      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0]) as {
            title?: string;
            answer?: string;
            timeline?: { past?: string; present?: string; future?: string };
            highlights?: string[];
          };

          if (parsed.answer) {
            return {
              title: stripHtml(parsed.title) || query,
              answer: stripHtml(parsed.answer),
              timeline: parsed.timeline
                ? {
                    past: parsed.timeline.past
                      ? stripHtml(parsed.timeline.past)
                      : undefined,
                    present: parsed.timeline.present
                      ? stripHtml(parsed.timeline.present)
                      : undefined,
                    future: parsed.timeline.future
                      ? stripHtml(parsed.timeline.future)
                      : undefined,
                  }
                : undefined,
              highlights: Array.isArray(parsed.highlights)
                ? parsed.highlights
                    .map((h) => stripHtml(String(h)))
                    .filter(Boolean)
                    .slice(0, 5)
                : [],
              citations: citations.slice(0, 5),
              sourceLabel,
              mode: "ai",
            };
          }
        } catch {
          // Fall through
        }
      }

      return {
        title: query,
        answer: truncateText(stripHtml(rawText), 620),
        highlights: [extractCoreKeywords(query)].filter(Boolean),
        citations: citations.slice(0, 5),
        sourceLabel,
        mode: "ai",
      };
    } catch (err) {
      // Silently handle 429 rate-limit/quota errors and fall back cleanly
      const msg = err instanceof Error ? err.message : String(err);
      const isRateLimited =
        msg.includes("429") ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.toLowerCase().includes("quota");
      if (isRateLimited && !grounded) {
        // Non-grounded tier is rate-limited; skip further Gemini attempts silently
        return null;
      }
      // Otherwise try next attempt in fallback chain
    }
  }

  return null;
}

function isFashionRelevantWiki(raw: WikiSummaryRaw): boolean {
  if (!raw.extract || raw.type === "disambiguation") return false;
  const hay = `${raw.title || ""} ${raw.description || ""} ${raw.extract}`.toLowerCase();
  return /\b(fashion|designer|textile|fabric|weave|weaving|embroidery|silk|cotton|couture|garment|clothing|apparel|sari|saree|craft|dye|handloom|brand|luxury|institute|architecture|art|style|couturier|jewel|actress|wedding|lehenga|leather|biomaterial|gala|metropolitan museum)\b/.test(
    hay
  );
}

async function fetchWikipediaSpotlight(
  query: string,
  capsuleMatches: NiftSearchMatches,
  wikiHits: WikiSearchHit[]
): Promise<WikiSpotlight | null> {
  const canonicalCandidate =
    capsuleMatches.designers[0]?.name ||
    capsuleMatches.crafts[0]?.name.split("(")[0].trim() ||
    null;

  let raw: WikiSummaryRaw | null = null;

  if (
    canonicalCandidate &&
    canonicalCandidate.toLowerCase() !== query.toLowerCase() &&
    !isQuestionQuery(query) &&
    canonicalCandidate.toLowerCase().includes(query.toLowerCase())
  ) {
    raw = await fetchWikiSummaryByTitle(canonicalCandidate);
  }

  if (!raw || !raw.extract || raw.type === "disambiguation") {
    if (!isQuestionQuery(query)) {
      const direct = await fetchWikiSummaryByTitle(query);
      if (direct && isFashionRelevantWiki(direct)) {
        raw = direct;
      }
    }

    if (!raw && wikiHits.length > 0) {
      for (const hit of wikiHits.slice(0, 3)) {
        const candidate = await fetchWikiSummaryByTitle(hit.title);
        if (candidate && isFashionRelevantWiki(candidate)) {
          raw = candidate;
          break;
        }
      }
    }

    if (!raw) {
      const core = extractCoreKeywords(query);
      const fallbackHits = await fetchWikiFullTextSearch(
        `${core} fashion OR designer OR textile`
      );
      if (fallbackHits[0]) {
        const contextual = await fetchWikiSummaryByTitle(fallbackHits[0].title);
        if (contextual && isFashionRelevantWiki(contextual)) {
          raw = contextual;
        }
      }
    }
  }

  if (!raw || !raw.title || !raw.extract) return null;

  return {
    title: stripHtml(raw.title),
    description: raw.description ? stripHtml(raw.description) : undefined,
    extract: truncateText(stripHtml(raw.extract), 420),
    thumbnailUrl: raw.thumbnail?.source,
    pageUrl:
      raw.content_urls?.desktop?.page ||
      `https://en.wikipedia.org/wiki/${encodeURIComponent(raw.title.replace(/\s+/g, "_"))}`,
  };
}

function classifySearchCategory(
  title: string,
  source: string,
  query: string
): ArticleCategory {
  const hay = `${title} ${source} ${query}`.toLowerCase();
  if (
    /\b(met gala|costume institute|haute couture|red carpet|couture week)\b/.test(
      hay
    )
  ) {
    return "Met Gala & Couture";
  }
  if (
    /\b(sustainab|circular|upcycl|eco|biomaterial|bio-fabricat|mycelium|zero-waste|slow fashion|3d print|ai fashion)\b/.test(
      hay
    )
  ) {
    return "Sustainability & Tech";
  }
  if (
    /\b(india|indian|sabyasachi|manish malhotra|anita dongre|raw mango|rahul mishra|handloom|saree|sari|lehenga|deepika|khadi|ikat|kalamkari|chanderi|bandhani|banarasi|vogue india|lakme|mumbai|delhi|jaipur)\b/.test(
      hay
    )
  ) {
    return "Indian Fashion";
  }
  if (
    /\b(architecture|interior|furniture|museum|exhibition|dezeen|wallpaper|designboom|industrial design)\b/.test(
      hay
    )
  ) {
    return "Design & Architecture";
  }
  if (
    /\b(revenue|lvmh|kering|ipo|billion|million|market|business|bof|wwd|ceo|retail|investor)\b/.test(
      hay
    )
  ) {
    return "Industry & Business";
  }
  return "Runway & Fashion Weeks";
}

async function fetchGoogleNewsArticles(query: string): Promise<Article[]> {
  const hasFashionDomainWord =
    /\b(fashion|design|designer|dress|couture|saree|sari|lehenga|wedding|pret|textile|fabric|weave|handloom|runway|brand|luxury|silk|bridal|jewelry|jewellery|style|garment|craft|leather|mycelium|sustainable|met gala|nyfw|pfw)\b/i.test(
      query
    );

  const searchTerm = hasFashionDomainWord
    ? query
    : `${query} fashion OR design`;

  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    searchTerm
  )}&hl=en-IN&gl=IN&ceid=IN:en`;

  try {
    const parsed = await Promise.race([
      parser.parseURL(rssUrl),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Google News RSS timeout")), 6000)
      ),
    ]);

    const items = (parsed.items || []).slice(0, 16);
    const seen = new Set<string>();
    const articles: Article[] = [];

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
        if (!sourceName && trailing.length < 48) {
          sourceName = trailing;
        }
        if (trailing.length < 48) {
          cleanTitle = fullTitle.slice(0, dashIdx).trim();
        }
      }

      if (!sourceName) sourceName = "Editorial Wire";

      const dedupeKey = cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 55);
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const rawSummary = stripHtml(
        item.contentSnippet || item.summary || item.content
      );
      const isDuplicateTitle =
        !rawSummary ||
        (rawSummary
          .toLowerCase()
          .startsWith(cleanTitle.toLowerCase().slice(0, 32)) &&
          rawSummary.length < cleanTitle.length + sourceName.length + 35);

      const summary = truncateText(
        isDuplicateTitle
          ? `Live editorial coverage from ${sourceName} related to “${query}”.`
          : rawSummary,
        240
      );

      const publishedRaw = item.isoDate || item.pubDate;
      const parsedDate = publishedRaw ? new Date(publishedRaw) : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();

      const category = classifySearchCategory(cleanTitle, sourceName, query);

      let imageUrl: string | undefined;
      const media = item["media:content"];
      if (Array.isArray(media)) {
        imageUrl = media.find((m) => m?.$?.url?.startsWith("http"))?.$?.url;
      } else if (media?.$?.url?.startsWith("http")) {
        imageUrl = media.$.url;
      }

      articles.push({
        id: stableId(`search-${query}-${link}`),
        title: cleanTitle,
        summary,
        url: link,
        source: sourceName,
        sourceGroup:
          category === "Indian Fashion"
            ? "Indian Fashion & Craft"
            : category === "Design & Architecture"
              ? "Design & Aesthetics"
              : "Global Fashion & Industry",
        category,
        publishedAt,
        imageUrl,
        tags: [extractCoreKeywords(query).slice(0, 24), sourceName, category]
          .filter(Boolean)
          .slice(0, 3),
        readingTimeMinutes: estimateReadingTime(`${cleanTitle} ${summary}`),
        accentTone: pickEditorialTone(`${sourceName}-${cleanTitle}`),
        isFallback: false,
      });
    }

    return articles;
  } catch {
    return [];
  }
}

function buildKeylessCitations(
  spotlight: WikiSpotlight | null,
  articles: Article[],
  artifacts: MetArtifact[]
): CitationSource[] {
  const citations: CitationSource[] = [];
  if (spotlight) {
    citations.push({
      title: `${spotlight.title} — Wikipedia`,
      url: spotlight.pageUrl,
      domain: "en.wikipedia.org",
    });
  }
  if (artifacts[0]) {
    citations.push({
      title: `${artifacts[0].title} (${artifacts[0].objectDate}) — The Met`,
      url: artifacts[0].objectURL,
      domain: "metmuseum.org",
    });
  }
  for (const art of articles.slice(0, 3)) {
    citations.push({
      title: `${truncateText(art.title, 60)} — ${art.source}`,
      url: art.url,
      domain: art.source,
    });
  }
  return citations.slice(0, 5);
}

function synthesizeKeylessAnswer(
  query: string,
  capsuleMatches: NiftSearchMatches,
  ddg: DdgResult | null,
  wikiHits: WikiSearchHit[],
  spotlight: WikiSpotlight | null,
  articles: Article[],
  museumArtifacts: MetArtifact[],
  images: SearchImage[]
): AtelierAnswer | null {
  const question = isQuestionQuery(query);
  const citations = buildKeylessCitations(spotlight, articles, museumArtifacts);
  const bestThumb =
    spotlight?.thumbnailUrl ||
    images[0]?.thumbnailUrl ||
    museumArtifacts[0]?.imageUrl;

  const buildTimeline = () => {
    const past = capsuleMatches.crafts[0]?.era
      ? `Rooted in ${capsuleMatches.crafts[0].era} across ${capsuleMatches.crafts[0].originState}.`
      : museumArtifacts[0]
        ? `Archived at The Met Costume Institute: ${museumArtifacts[0].title} (${museumArtifacts[0].objectDate}, ${museumArtifacts[0].culture}).`
        : undefined;
    const present = articles[0]
      ? `Active in contemporary press via ${articles[0].source}: “${truncateText(articles[0].title, 95)}”.`
      : capsuleMatches.designers[0]
        ? capsuleMatches.designers[0].signatureStyle
        : undefined;
    const future = /\b(bio|mycelium|sustain|circular|3d|ai|future|2027|2028|zero-waste)\b/i.test(
      query
    )
      ? "Accelerating toward traceable, regenerative bio-materials and low-waste digital tailoring pipelines."
      : capsuleMatches.crafts[0]
        ? "Contemporary ateliers are pairing this heritage craft with modular silhouettes and traceable slow-fashion supply chains."
        : undefined;

    return past || present || future ? { past, present, future } : undefined;
  };

  if (capsuleMatches.terms.length >= 2) {
    const [t1, t2] = capsuleMatches.terms;
    return {
      title: `${t1.term} vs. ${t2.term}`,
      answer: `${t1.term}: ${t1.definition} In contrast, ${t2.term}: ${t2.definition}`,
      timeline: {
        past: `${t1.term} originated in ${t1.originLanguage}; ${t2.term} emerged from ${t2.originLanguage}.`,
        present: `Today both tiers anchor global fashion calendars across Paris, Milan, Mumbai, and New York.`,
        future: `Demi-couture, AI patternmaking, and made-to-order digital ateliers are steadily blurring the boundary between bespoke and ready-to-wear.`,
      },
      highlights: [t1.term, t2.term, t1.category, "Couture"],
      citations,
      sourceLabel: "Atelier Lexicon · Studio Archive",
      mode: "synthesis",
      thumbnailUrl: bestThumb,
      referenceUrl: spotlight?.pageUrl,
      referenceLabel: spotlight
        ? `Read ${spotlight.title} on Wikipedia`
        : undefined,
    };
  }

  if (!question && spotlight && spotlight.extract.length > 80) {
    return {
      title: spotlight.title,
      answer: spotlight.extract,
      timeline: buildTimeline(),
      highlights: Array.from(
        new Set(
          [
            spotlight.title,
            capsuleMatches.designers[0]?.label,
            capsuleMatches.crafts[0]?.originState,
            capsuleMatches.crafts[0]?.name.split("(")[0].trim(),
            capsuleMatches.terms[0]?.category,
            museumArtifacts[0]?.culture,
          ].filter(Boolean) as string[]
        )
      ).slice(0, 4),
      citations,
      sourceLabel: "Atelier Spotlight · Wikipedia & Met Archive",
      mode: "synthesis",
      thumbnailUrl: bestThumb,
      referenceUrl: spotlight.pageUrl,
      referenceLabel: "Read full profile",
    };
  }

  if (ddg?.abstractText && ddg.abstractText.length > 45) {
    return {
      title: ddg.heading || spotlight?.title || query,
      answer: truncateText(ddg.abstractText, 380),
      timeline: buildTimeline(),
      highlights: [
        ddg.heading || extractCoreKeywords(query),
        museumArtifacts[0]?.culture || "Fashion Archive",
      ].filter(Boolean),
      citations,
      sourceLabel: "Atelier Synthesis · Knowledge & Press",
      mode: "synthesis",
      thumbnailUrl: ddg.imageUrl || bestThumb,
      referenceUrl: ddg.abstractUrl || spotlight?.pageUrl,
      referenceLabel: "Read full reference",
    };
  }

  if (question) {
    const pressText = articles
      .slice(0, 8)
      .map((a) => `${a.title} ${a.summary}`)
      .join(" ");
    const normPress = normalizeText(pressText);

    const mentionedDesigners = DESIGNER_SPOTLIGHTS.filter((d) => {
      const firstToken = normalizeText(d.name).split(" ")[0];
      const normLabel = normalizeText(d.label.split("/")[0].trim());
      return (
        (firstToken.length > 4 && normPress.includes(firstToken)) ||
        (normLabel.length > 4 && normPress.includes(normLabel))
      );
    }).slice(0, 3);

    const bestWikiSnippet = wikiHits.find(
      (h) =>
        h.snippet.length > 50 &&
        /\b(fashion|designer|textile|fabric|weave|silk|cotton|couture|leather|material|sari|saree|garment|dress|brand|craft|mycelium|bio|sustainable|actress|wedding|gala)\b/i.test(
          `${h.title} ${h.snippet}`
        ) &&
        extractCoreKeywords(query)
          .split(" ")
          .some((kw) => kw.length > 3 && normalizeText(h.snippet).includes(kw))
    );

    const topHeadlines = articles
      .slice(0, 2)
      .map((a) => `“${a.title}” (${a.source})`);

    const parts: string[] = [];

    if (
      mentionedDesigners.length > 0 &&
      /\b(who|design|designer|wore|bridal|wedding|dress|lehenga|saree|sari|couture)\b/i.test(
        query
      )
    ) {
      const names = mentionedDesigners
        .map((d) => `${d.name} (${d.label})`)
        .join(" and ");
      parts.push(
        `Editorial press coverage links this look directly to ${names}.`
      );
      if (topHeadlines.length > 0) {
        parts.push(`Key reports include ${topHeadlines.join(" and ")}.`);
      }

      const bestPressArticle =
        articles.find((a) =>
          normalizeText(a.title).includes(
            normalizeText(mentionedDesigners[0].name).split(" ")[0]
          )
        ) || articles[0];

      return {
        title: `Atelier Answer: ${mentionedDesigners[0].name}`,
        answer: parts.join(" "),
        timeline: buildTimeline(),
        highlights: [
          ...mentionedDesigners.map((d) => d.name),
          capsuleMatches.crafts[0]?.name || "Bridal Couture",
          bestPressArticle?.source || "Vogue India",
        ].slice(0, 4),
        citations,
        sourceLabel: "Atelier Synthesis · Live Press & Archives",
        mode: "synthesis",
        thumbnailUrl: bestThumb,
        referenceUrl: bestPressArticle?.url || spotlight?.pageUrl,
        referenceLabel: bestPressArticle
          ? `Read on ${bestPressArticle.source}`
          : "Read full profile",
      };
    }

    if (
      bestWikiSnippet ||
      spotlight ||
      topHeadlines.length > 0 ||
      capsuleMatches.crafts[0]
    ) {
      if (capsuleMatches.crafts[0]) {
        const c = capsuleMatches.crafts[0];
        parts.push(
          `${c.name} (${c.originState}) is crafted through ${c.technique}`
        );
      } else if (bestWikiSnippet) {
        parts.push(
          `From ${bestWikiSnippet.title}: ${bestWikiSnippet.snippet.replace(/\.+$/, "")}.`
        );
      } else if (spotlight) {
        parts.push(truncateText(spotlight.extract, 260));
      }
      if (topHeadlines.length > 0) {
        parts.push(`Recent press coverage includes ${topHeadlines.join(" and ")}.`);
      }

      return {
        title:
          capsuleMatches.crafts[0]?.name ||
          bestWikiSnippet?.title ||
          spotlight?.title ||
          query,
        answer: parts.join(" "),
        timeline: buildTimeline(),
        highlights: Array.from(
          new Set(
            [
              capsuleMatches.crafts[0]?.name.split("(")[0].trim(),
              capsuleMatches.crafts[0]?.originState,
              bestWikiSnippet?.title,
              spotlight?.title,
              articles[0]?.category,
            ].filter(Boolean) as string[]
          )
        ).slice(0, 4),
        citations,
        sourceLabel: "Atelier Synthesis · Wikipedia, Met & Press",
        mode: "synthesis",
        thumbnailUrl: bestThumb,
        referenceUrl: spotlight?.pageUrl || articles[0]?.url,
        referenceLabel: spotlight ? "Read full Wikipedia article" : "Read source",
      };
    }
  }

  if (spotlight) {
    return {
      title: spotlight.title,
      answer: spotlight.extract,
      timeline: buildTimeline(),
      highlights: [
        spotlight.title,
        spotlight.description || "Design Archive",
      ].filter(Boolean),
      citations,
      sourceLabel: "Atelier Spotlight · Wikipedia",
      mode: "synthesis",
      thumbnailUrl: bestThumb,
      referenceUrl: spotlight.pageUrl,
      referenceLabel: "Read full profile",
    };
  }

  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") || "").trim();

  if (!rawQuery || rawQuery.length < 2) {
    const empty: SearchApiResponse = {
      query: rawQuery,
      cleanQuery: rawQuery,
      isVisualQuery: false,
      atelierAnswer: null,
      spotlight: null,
      images: [],
      museumArtifacts: [],
      niftMatches: { crafts: [], designers: [], terms: [], palettes: [] },
      articles: [],
      searchedAt: new Date().toISOString(),
    };
    return NextResponse.json(empty);
  }

  const cacheKey = rawQuery.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json(cached.data, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=172800",
      },
    });
  }

  const { isVisualQuery, cleanQuery } = detectVisualQuery(rawQuery);
  const capsuleMatches = searchLocalCapsule(cleanQuery);
  const coreKeywords = extractCoreKeywords(cleanQuery);
  const metKeyword = pickMetSearchKeyword(cleanQuery);
  const isIndianMetQuery =
    /\b(india|indian|sari|saree|banarasi|kashmir|ikat|kalamkari|chanderi|patola|brocade)\b/i.test(
      cleanQuery
    );

  // Run ALL intelligence & multi-image sources in parallel
  const [
    geminiAnswer,
    wikiHits,
    wikimediaImgs,
    openverseImgs,
    metSearch,
    ddg,
    articles,
  ] = await Promise.all([
    fetchGeminiGroundedAnswer(cleanQuery),
    fetchWikiFullTextSearch(
      isQuestionQuery(cleanQuery)
        ? `${coreKeywords} fashion OR textile OR material`
        : cleanQuery
    ),
    fetchWikimediaImages(cleanQuery),
    fetchOpenverseImages(cleanQuery),
    searchMetCostumeInstitute({
      query: metKeyword,
      departmentId: isIndianMetQuery ? 6 : 8,
      geoLocation: isIndianMetQuery ? "India" : undefined,
      limit: 4,
      allowNoImage: false,
    }),
    fetchDuckDuckGoAnswer(isQuestionQuery(cleanQuery) ? cleanQuery : coreKeywords),
    fetchGoogleNewsArticles(cleanQuery),
  ]);

  const museumArtifacts = metSearch.artifacts;
  const images = mergeVisualGallery(openverseImgs, wikimediaImgs, museumArtifacts);
  const spotlight = await fetchWikipediaSpotlight(
    cleanQuery,
    capsuleMatches,
    wikiHits
  );

  const atelierAnswer: AtelierAnswer | null = geminiAnswer
    ? {
        ...geminiAnswer,
        thumbnailUrl:
          spotlight?.thumbnailUrl ||
          images[0]?.thumbnailUrl ||
          museumArtifacts[0]?.imageUrl ||
          ddg?.imageUrl,
        citations:
          geminiAnswer.citations && geminiAnswer.citations.length > 0
            ? geminiAnswer.citations
            : buildKeylessCitations(spotlight, articles, museumArtifacts),
        referenceUrl:
          geminiAnswer.citations?.[0]?.url ||
          spotlight?.pageUrl ||
          articles[0]?.url,
        referenceLabel: geminiAnswer.citations?.[0]
          ? `Source: ${geminiAnswer.citations[0].domain || geminiAnswer.citations[0].title}`
          : spotlight
            ? `Read ${spotlight.title} on Wikipedia`
            : undefined,
      }
    : synthesizeKeylessAnswer(
        cleanQuery,
        capsuleMatches,
        ddg,
        wikiHits,
        spotlight,
        articles,
        museumArtifacts,
        images
      );

  const payload: SearchApiResponse = {
    query: rawQuery,
    cleanQuery,
    isVisualQuery,
    atelierAnswer,
    spotlight,
    images,
    museumArtifacts,
    niftMatches: capsuleMatches,
    articles,
    searchedAt: new Date().toISOString(),
  };

  searchCache.set(cacheKey, {
    data: payload,
    expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
  });

  if (searchCache.size > 100) {
    const firstKey = searchCache.keys().next().value;
    if (firstKey) searchCache.delete(firstKey);
  }

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=172800",
    },
  });
}
