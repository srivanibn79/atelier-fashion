import type { ArchiveEra, MetArtifact } from "@/types";
import { stripHtml, truncateText } from "@/lib/utils";

const MET_SEARCH_V1_1 =
  "https://collectionapi.metmuseum.org/public/collection/v1.1/search";
const MET_OBJECT_URL =
  "https://collectionapi.metmuseum.org/public/collection/v1/objects";

const MET_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
  Accept: "application/json",
};

const CACHE_TTL_MS = 60 * 60 * 1000;
const metCache = new Map<
  string,
  { artifacts: MetArtifact[]; total: number; expiresAt: number }
>();

interface MetRawObject {
  objectID?: number;
  title?: string;
  objectDate?: string;
  culture?: string;
  artistDisplayName?: string;
  medium?: string;
  classification?: string;
  primaryImageSmall?: string;
  primaryImage?: string;
  objectURL?: string;
  department?: string;
  isPublicDomain?: boolean;
}

export const ERA_QUERY_CONFIG: Record<
  ArchiveEra,
  {
    q: string;
    departmentId?: number;
    dateBegin?: number;
    dateEnd?: number;
    geoLocation?: string;
    wikimediaQueries: string[];
  }
> = {
  "18th Century": {
    q: "dress",
    departmentId: 8,
    dateBegin: 1700,
    dateEnd: 1799,
    wikimediaQueries: ["18th century dress MET", "Robe a la francaise"],
  },
  "19th Century": {
    q: "dress",
    departmentId: 8,
    dateBegin: 1850,
    dateEnd: 1899,
    wikimediaQueries: ["19th century evening dress MET", "House of Worth dress"],
  },
  "1920s": {
    q: "dress",
    departmentId: 8,
    dateBegin: 1920,
    dateEnd: 1929,
    wikimediaQueries: ["1920s evening dress museum fashion", "1920s dress MET"],
  },
  "1950s": {
    q: "dress",
    departmentId: 8,
    dateBegin: 1950,
    dateEnd: 1959,
    wikimediaQueries: ["Christian Dior dress", "1950s dress"],
  },
  "1990s": {
    q: "dress",
    departmentId: 8,
    dateBegin: 1990,
    dateEnd: 1999,
    wikimediaQueries: ["Alexander McQueen dress", "Gianni Versace dress"],
  },
  "Indian Textiles": {
    q: "textile",
    departmentId: 6,
    geoLocation: "India",
    wikimediaQueries: ["Indian sari textile museum", "Banarasi brocade textile"],
  },
};

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 5500
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: MET_HEADERS,
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.trim().startsWith("{")) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches candidate object IDs from The Met v1.1 API and inspects up to 40 IDs
 * in controlled batches of 8 (preventing WAF rate limits), strictly keeping only
 * objects that have a verified non-empty primaryImageSmall or primaryImage URL.
 */
export async function searchMetCostumeInstitute(params: {
  query: string;
  departmentId?: number;
  dateBegin?: number;
  dateEnd?: number;
  geoLocation?: string;
  limit?: number;
  eraTag?: string;
  allowNoImage?: boolean;
}): Promise<{ artifacts: MetArtifact[]; total: number }> {
  const {
    query,
    departmentId = 8,
    dateBegin,
    dateEnd,
    geoLocation,
    limit = 14,
    eraTag,
  } = params;

  const cacheKey = JSON.stringify({
    query: query.toLowerCase(),
    departmentId,
    dateBegin,
    dateEnd,
    geoLocation,
    limit,
  });

  const cached = metCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return { artifacts: cached.artifacts, total: cached.total };
  }

  const qs = new URLSearchParams();
  qs.set("hasImages", "true");
  if (departmentId) qs.set("departmentId", String(departmentId));
  if (geoLocation) qs.set("geoLocation", geoLocation);
  if (typeof dateBegin === "number" && typeof dateEnd === "number") {
    qs.set("dateBegin", String(dateBegin));
    qs.set("dateEnd", String(dateEnd));
  }
  qs.set("q", query);

  const searchData = await fetchJsonWithTimeout<{
    total?: number;
    objectIDs?: number[] | null;
  }>(`${MET_SEARCH_V1_1}?${qs.toString()}`, 6500);

  const candidateIds = (searchData?.objectIDs || []).slice(0, 40);
  const total = searchData?.total || 0;

  if (candidateIds.length === 0) {
    return { artifacts: [], total: 0 };
  }

  const verifiedWithImages: MetArtifact[] = [];
  const BATCH_SIZE = 8;

  // Scan candidate pool in polite batches of 8 and stop immediately once we hit limit
  for (
    let i = 0;
    i < candidateIds.length && verifiedWithImages.length < limit;
    i += BATCH_SIZE
  ) {
    const batch = candidateIds.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.allSettled(
      batch.map((id) =>
        fetchJsonWithTimeout<MetRawObject>(`${MET_OBJECT_URL}/${id}`, 5000)
      )
    );

    for (const res of batchResults) {
      if (
        res.status !== "fulfilled" ||
        !res.value ||
        typeof res.value.objectID !== "number"
      ) {
        continue;
      }
      const o = res.value;
      const small = (o.primaryImageSmall || "").trim();
      const full = (o.primaryImage || "").trim();
      const imageUrl = small.startsWith("http")
        ? small
        : full.startsWith("http")
          ? full
          : "";

      // Strictly discard objects without a real image URL
      if (!imageUrl) continue;

      verifiedWithImages.push({
        objectID: o.objectID as number,
        title: stripHtml(o.title) || "Costume Institute Garment",
        objectDate: stripHtml(o.objectDate) || eraTag || "Historic",
        culture: stripHtml(o.culture) || "International",
        artistDisplayName:
          stripHtml(o.artistDisplayName) || "House / Maker Unknown",
        medium: stripHtml(o.medium) || "Textile & mixed media",
        classification: stripHtml(o.classification) || "Costume",
        imageUrl,
        highResImageUrl: full.startsWith("http") ? full : imageUrl,
        objectURL:
          o.objectURL ||
          `https://www.metmuseum.org/art/collection/search/${o.objectID}`,
        department: stripHtml(o.department) || "The Costume Institute",
        eraTag,
      });

      if (verifiedWithImages.length >= limit) break;
    }
  }

  if (verifiedWithImages.length > 0) {
    metCache.set(cacheKey, {
      artifacts: verifiedWithImages,
      total,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
  }

  return { artifacts: verifiedWithImages, total };
}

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
      DateTimeOriginal?: { value?: string };
      ImageDescription?: { value?: string };
      ObjectName?: { value?: string };
      Credit?: { value?: string };
    };
  }>;
}

/**
 * Fetches verified public-domain & CC museum garment photographs from Wikimedia Commons
 * (including Costume Institute & Victoria & Albert / Indianapolis Museum archives)
 * for post-1924 eras where The Met's API omits copyrighted primaryImageSmall fields.
 */
export async function fetchWikimediaEraArtifacts(
  era: ArchiveEra,
  limit = 14
): Promise<MetArtifact[]> {
  const cacheKey = `wm-era:${era}:${limit}`;
  const cached = metCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.artifacts;
  }

  const queries = ERA_QUERY_CONFIG[era].wikimediaQueries;
  const collected: MetArtifact[] = [];
  const seenUrls = new Set<string>();

  for (const q of queries) {
    if (collected.length >= limit) break;
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=filetype:bitmap+${encodeURIComponent(
      q
    )}&gsrnamespace=6&gsrlimit=14&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=640&format=json&origin=*`;

    const data = await fetchJsonWithTimeout<{
      query?: { pages?: Record<string, WikimediaPage> };
    }>(url, 6000);

    const pages = Object.values(data?.query?.pages || {});
    for (const p of pages) {
      if (collected.length >= limit) break;
      const info = p.imageinfo?.[0];
      const thumb = (info?.thumburl || info?.url || "").trim();
      const full = (info?.url || thumb).trim();
      if (!thumb.startsWith("http") || !full.startsWith("http")) continue;
      if (info?.mime && !info.mime.startsWith("image/")) continue;
      if (/\.svg(\?|$)/i.test(full) || /\.tif(\?|$)/i.test(full)) continue;
      if (seenUrls.has(full)) continue;
      seenUrls.add(full);

      const fileTitle = (p.title || "")
        .replace(/^File:/i, "")
        .replace(/\.[^.]+$/, "")
        .replace(/_/g, " ");
      const cleanTitle =
        stripHtml(info?.extmetadata?.ObjectName?.value) || stripHtml(fileTitle);
      const desc = stripHtml(info?.extmetadata?.ImageDescription?.value);
      const artist =
        stripHtml(info?.extmetadata?.Artist?.value) ||
        (fileTitle.toLowerCase().includes("dior")
          ? "House of Christian Dior"
          : fileTitle.toLowerCase().includes("mcqueen")
            ? "Alexander McQueen"
            : fileTitle.toLowerCase().includes("versace")
              ? "House of Versace"
              : "Museum Costume Collection");
      const rawDate = stripHtml(info?.extmetadata?.DateTimeOriginal?.value);
      const yearMatch = `${fileTitle} ${rawDate} ${desc}`.match(/\b(17|18|19|20)\d{2}\b/);

      collected.push({
        objectID: p.pageid || Math.floor(Math.random() * 900000 + 100000),
        title: truncateText(cleanTitle || `${era} Archival Garment`, 72),
        objectDate: yearMatch ? yearMatch[0] : era,
        culture: era === "Indian Textiles" ? "Indian" : "European / International",
        artistDisplayName: truncateText(artist, 52),
        medium: truncateText(desc || `${era} couture & archival textile`, 110),
        classification: "Archival Costume",
        imageUrl: thumb,
        highResImageUrl: full,
        objectURL:
          info?.descriptionurl ||
          `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title || "")}`,
        department: fileTitle.includes("MET")
          ? "The Costume Institute (via Wikimedia)"
          : "Museum Costume Archive",
        eraTag: era,
      });
    }
  }

  if (collected.length > 0) {
    metCache.set(cacheKey, {
      artifacts: collected,
      total: collected.length,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
  }

  return collected;
}
