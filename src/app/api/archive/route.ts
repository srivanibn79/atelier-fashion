import { NextResponse } from "next/server";
import {
  ERA_QUERY_CONFIG,
  fetchWikimediaEraArtifacts,
  searchMetCostumeInstitute,
} from "@/lib/metMuseum";
import type { ArchiveApiResponse, ArchiveEra, MetArtifact } from "@/types";

export const revalidate = 3600;

const VALID_ERAS: ArchiveEra[] = [
  "18th Century",
  "19th Century",
  "1920s",
  "1950s",
  "1990s",
  "Indian Textiles",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawEra = (searchParams.get("era") || "18th Century") as ArchiveEra;
  const era: ArchiveEra = VALID_ERAS.includes(rawEra) ? rawEra : "18th Century";

  const cfg = ERA_QUERY_CONFIG[era];
  const TARGET_COUNT = 14;

  // 1. Fetch verified image-only objects from The Met Museum Open Access API v1.1
  const { artifacts: metArtifacts, total } = await searchMetCostumeInstitute({
    query: cfg.q,
    departmentId: cfg.departmentId,
    dateBegin: cfg.dateBegin,
    dateEnd: cfg.dateEnd,
    geoLocation: cfg.geoLocation,
    limit: TARGET_COUNT,
    eraTag: era,
  });

  // 2. For copyright-restricted eras (1920s, 1950s, 1990s) where Met blanks primaryImageSmall,
  // supplement cleanly with real museum garment photographs from Wikimedia Commons
  let combined: MetArtifact[] = [...metArtifacts];
  if (combined.length < 12) {
    const wikimediaArtifacts = await fetchWikimediaEraArtifacts(
      era,
      TARGET_COUNT - combined.length
    );
    const seenUrls = new Set(combined.map((a) => a.imageUrl));
    for (const wm of wikimediaArtifacts) {
      if (!seenUrls.has(wm.imageUrl)) {
        seenUrls.add(wm.imageUrl);
        combined.push(wm);
      }
    }
  }

  // Strictly guarantee every returned record has a verified HTTP image URL
  combined = combined
    .filter((a) => a.imageUrl && a.imageUrl.startsWith("http"))
    .slice(0, 16);

  const payload: ArchiveApiResponse = {
    era,
    artifacts: combined,
    totalAvailable: Math.max(total, combined.length),
    fetchedAt: new Date().toISOString(),
    fromFallback: metArtifacts.length === 0,
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
    },
  });
}
