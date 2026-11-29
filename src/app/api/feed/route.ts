import { NextResponse } from "next/server";
import Parser from "rss-parser";
import { RSS_FEEDS, type RssFeedConfig } from "@/data/rssFeeds";
import { FALLBACK_ARTICLES } from "@/data/fallbackArticles";
import {
  estimateReadingTime,
  pickEditorialTone,
  stableId,
  stripHtml,
  truncateText,
} from "@/lib/utils";
import type { Article, ArticleCategory, FeedApiResponse } from "@/types";

export const revalidate = 3600;

type CustomFeedItem = {
  title?: string;
  link?: string;
  pubDate?: string;
  isoDate?: string;
  creator?: string;
  author?: string;
  source?: string | { _: string };
  content?: string;
  contentSnippet?: string;
  summary?: string;
  categories?: (string | { _: string })[];
  enclosure?: { url?: string; type?: string };
  "content:encoded"?: string;
  "media:content"?:
    | { $?: { url?: string; medium?: string; type?: string } }
    | Array<{ $?: { url?: string; medium?: string; type?: string } }>;
  "media:thumbnail"?: { $?: { url?: string } } | Array<{ $?: { url?: string } }>;
  "dc:creator"?: string;
};

const parser = new Parser<Record<string, unknown>, CustomFeedItem>({
  timeout: 8000,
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
      ["media:thumbnail", "media:thumbnail", { keepArray: true }],
      ["content:encoded", "content:encoded"],
      ["dc:creator", "dc:creator"],
    ],
  },
});

interface MemoryCache {
  data: FeedApiResponse;
  expiresAt: number;
}

const CACHE_TTL_MS = 60 * 60 * 1000;
let memoryCache: MemoryCache | null = null;

function isValidImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return false;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.includes("pixel") ||
    lower.includes("tracker") ||
    lower.includes("1x1") ||
    lower.includes("gravatar") ||
    lower.includes("feedburner") ||
    lower.endsWith(".svg") ||
    lower.endsWith(".ico")
  ) {
    return false;
  }
  return true;
}

function extractImage(item: CustomFeedItem): string | undefined {
  const mediaContent = item["media:content"];
  if (Array.isArray(mediaContent)) {
    for (const m of mediaContent) {
      const url = m?.$?.url;
      if (isValidImageUrl(url)) return url;
    }
  } else if (mediaContent?.$?.url && isValidImageUrl(mediaContent.$.url)) {
    return mediaContent.$.url;
  }

  const mediaThumb = item["media:thumbnail"];
  if (Array.isArray(mediaThumb)) {
    for (const t of mediaThumb) {
      const url = t?.$?.url;
      if (isValidImageUrl(url)) return url;
    }
  } else if (mediaThumb?.$?.url && isValidImageUrl(mediaThumb.$.url)) {
    return mediaThumb.$.url;
  }

  if (
    item.enclosure?.url &&
    (!item.enclosure.type || item.enclosure.type.startsWith("image")) &&
    isValidImageUrl(item.enclosure.url)
  ) {
    return item.enclosure.url;
  }

  const html = item["content:encoded"] || item.content || item.summary || "";
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch && isValidImageUrl(imgMatch[1])) {
    return imgMatch[1].replace(/&amp;/g, "&");
  }

  return undefined;
}

function classifyCategory(
  title: string,
  summary: string,
  tags: string[],
  feed: RssFeedConfig
): ArticleCategory {
  const haystack = `${title} ${summary} ${tags.join(" ")}`.toLowerCase();

  // Dedicated event feeds retain their core category unless clearly overridden
  if (
    feed.id === "met-gala-couture" ||
    /\b(met gala|costume institute|haute couture|red carpet|couture week|couture show)\b/.test(
      haystack
    )
  ) {
    return "Met Gala & Couture";
  }

  if (
    feed.id === "sustainability-tech" ||
    /\b(sustainab|circular|upcycl|recycl|biomaterial|bio-fabricat|mycelium|eco-friendly|zero-waste|slow fashion|organic cotton|regenerative|3d print|ai fashion|fashion tech|digital product passport)\b/.test(
      haystack
    )
  ) {
    return "Sustainability & Tech";
  }

  if (
    feed.id === "indian-couture-lfw" ||
    feed.id === "vogue-india" ||
    feed.id === "homegrown" ||
    /\b(india|indian|sabyasachi|manish malhotra|anita dongre|handloom|khadi|saree|sari|banarasi|chanderi|kalamkari|ikat|bandhani|lakme|india couture week|mumbai|jaipur|delhi|rahul mishra|raw mango|anamika khanna)\b/.test(
      haystack
    )
  ) {
    if (feed.id === "ad-india") return "Design & Architecture";
    return "Indian Fashion";
  }

  if (
    feed.id === "paris-fashion-week" ||
    feed.id === "nyfw-lfw" ||
    feed.id === "milan-fashion-week" ||
    /\b(paris fashion week|milan fashion week|new york fashion week|london fashion week|nyfw|pfw|mfw|lfw|runway|fashion week|spring\/summer|fall\/winter|resort|cruise|collection|silhouette|menswear|womenswear|street style)\b/.test(
      haystack
    )
  ) {
    return "Runway & Fashion Weeks";
  }

  if (
    feed.id === "bof" ||
    /\b(lvmh|kering|revenue|ceo|acquisition|retail|market|brand strategy|ipo|luxury market|sales|business|tariff|supply chain|earnings|billion|million)\b/.test(
      haystack
    )
  ) {
    return "Industry & Business";
  }

  if (
    feed.sourceGroup === "Design & Aesthetics" ||
    feed.id === "ad-india" ||
    /\b(architecture|interior|furniture|museum|exhibition|industrial design|ceramic|sculpture|gallery|typography|pavilion|building)\b/.test(
      haystack
    )
  ) {
    return "Design & Architecture";
  }

  return feed.defaultCategory;
}

function extractTags(item: CustomFeedItem, feed: RssFeedConfig): string[] {
  const raw: string[] = [];
  if (feed.eventTag) raw.push(feed.eventTag);
  if (Array.isArray(item.categories)) {
    for (const cat of item.categories) {
      const value = typeof cat === "string" ? cat : cat?._;
      if (value) {
        const cleaned = stripHtml(value);
        if (cleaned.length > 1 && cleaned.length < 28) {
          raw.push(cleaned);
        }
      }
    }
  }
  const unique = Array.from(new Set(raw)).slice(0, 3);
  if (unique.length === 0) {
    unique.push(feed.defaultCategory, feed.name);
  }
  return unique;
}

async function fetchSingleFeed(feed: RssFeedConfig): Promise<Article[]> {
  try {
    const parsed = await Promise.race([
      parser.parseURL(feed.url),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout: ${feed.id}`)), 7500)
      ),
    ]);

    const isGoogleNews = feed.url.includes("news.google.com/rss");
    const items = (parsed.items || []).slice(0, feed.maxItems);
    const articles: Article[] = [];

    for (const item of items) {
      const fullTitle = stripHtml(item.title);
      const link = item.link?.trim();
      if (!fullTitle || !link) continue;

      let displayTitle = fullTitle;
      let displaySource = feed.name;

      if (isGoogleNews) {
        const itemSrc =
          typeof item.source === "string"
            ? stripHtml(item.source)
            : stripHtml(item.source?._);
        const dashIdx = fullTitle.lastIndexOf(" - ");
        if (dashIdx > 15) {
          const trailing = fullTitle.slice(dashIdx + 3).trim();
          if (trailing.length < 48) {
            displayTitle = fullTitle.slice(0, dashIdx).trim();
            if (feed.eventTag && itemSrc) {
              displaySource = itemSrc;
            } else if (feed.eventTag) {
              displaySource = trailing;
            }
          }
        } else if (feed.eventTag && itemSrc) {
          displaySource = itemSrc;
        }
      }

      const rawSummary = stripHtml(
        item.contentSnippet ||
          item.summary ||
          item.content ||
          item["content:encoded"]
      );
      const isRedundantSummary =
        !rawSummary ||
        (rawSummary
          .toLowerCase()
          .startsWith(displayTitle.toLowerCase().slice(0, 35)) &&
          rawSummary.length < displayTitle.length + 50);
      const summary = truncateText(
        isRedundantSummary
          ? `Editorial dispatch from ${displaySource} covering ${feed.eventTag || feed.defaultCategory}.`
          : rawSummary,
        240
      );

      const tags = extractTags(item, feed);
      const category = classifyCategory(displayTitle, summary, tags, feed);
      const publishedRaw = item.isoDate || item.pubDate;
      const parsedDate = publishedRaw ? new Date(publishedRaw) : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();

      const author =
        stripHtml(item["dc:creator"] || item.creator || item.author) ||
        undefined;
      const imageUrl = extractImage(item);

      articles.push({
        id: stableId(`${feed.id}-${link}`),
        title: displayTitle,
        summary,
        url: link,
        source: displaySource,
        sourceGroup: feed.sourceGroup,
        category,
        publishedAt,
        imageUrl,
        author,
        tags,
        readingTimeMinutes: estimateReadingTime(rawSummary || displayTitle),
        accentTone: pickEditorialTone(`${feed.id}-${displayTitle}`),
        isFallback: false,
      });
    }

    return articles;
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get("refresh") === "1";

  if (!forceRefresh && memoryCache && Date.now() < memoryCache.expiresAt) {
    return NextResponse.json(memoryCache.data, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  }

  const results = await Promise.allSettled(
    RSS_FEEDS.map((feed) => fetchSingleFeed(feed))
  );

  let liveSourcesCount = 0;
  const buckets: Article[][] = [];

  for (const res of results) {
    if (res.status === "fulfilled" && res.value.length > 0) {
      liveSourcesCount += 1;
      const sortedBucket = [...res.value].sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
      buckets.push(sortedBucket);
    }
  }

  // Balanced round-robin interleave so Global Fashion Weeks, Met Gala,
  // Indian Fashion, Industry, Architecture, and Sustainability all appear prominently
  const interleaved: Article[] = [];
  const maxBucketLen = Math.max(0, ...buckets.map((b) => b.length));
  for (let i = 0; i < maxBucketLen; i++) {
    for (const bucket of buckets) {
      if (bucket[i]) interleaved.push(bucket[i]);
    }
  }

  // Deduplicate by normalized title
  const seenTitles = new Set<string>();
  const dedupedLive: Article[] = [];
  for (const article of interleaved) {
    const key = article.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 55);
    if (!seenTitles.has(key)) {
      seenTitles.add(key);
      dedupedLive.push(article);
    }
  }

  const usingFallback = dedupedLive.length < 10;
  const mergedArticles: Article[] = dedupedLive.slice(0, 72);

  // Guarantee every one of the 6 categories has at least 3 rich articles
  const categoryCounts = new Map<string, number>();
  for (const a of mergedArticles) {
    categoryCounts.set(a.category, (categoryCounts.get(a.category) || 0) + 1);
  }

  for (const fb of FALLBACK_ARTICLES) {
    const currentCount = categoryCounts.get(fb.category) || 0;
    if (usingFallback || currentCount < 3 || mergedArticles.length < 24) {
      mergedArticles.push(fb);
      categoryCounts.set(fb.category, currentCount + 1);
    }
  }

  const payload: FeedApiResponse = {
    articles: mergedArticles.slice(0, 76),
    fetchedAt: new Date().toISOString(),
    liveSourcesCount,
    totalSourcesConfigured: RSS_FEEDS.length,
    usingFallback,
  };

  memoryCache = {
    data: payload,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
    },
  });
}
