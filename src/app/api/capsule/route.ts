import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  DAILY_COLOR_PROMPTS,
  DESIGNER_SPOTLIGHTS,
  FASHION_TERMS,
  INDIAN_CRAFTS,
} from "@/data/niftCapsuleData";
import { stripHtml } from "@/lib/utils";
import type { DailyCapsuleBundle } from "@/types";

const CAPSULE_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24-hour TTL per date + seed
const capsuleCache = new Map<
  string,
  { data: DailyCapsuleBundle; expiresAt: number }
>();

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildArchiveFallbackCapsule(
  dateKey: string,
  seed: string
): DailyCapsuleBundle {
  const base = `${dateKey}:${seed}`;
  const craftIdx = hashString(`${base}:craft`) % INDIAN_CRAFTS.length;
  const designerIdx = hashString(`${base}:designer`) % DESIGNER_SPOTLIGHTS.length;
  const termIdx = hashString(`${base}:term`) % FASHION_TERMS.length;
  const paletteIdx = hashString(`${base}:palette`) % DAILY_COLOR_PROMPTS.length;

  return {
    dateKey,
    seed,
    generatedBy: "archive",
    craft: INDIAN_CRAFTS[craftIdx],
    designer: DESIGNER_SPOTLIGHTS[designerIdx],
    term: FASHION_TERMS[termIdx],
    palette: DAILY_COLOR_PROMPTS[paletteIdx],
    generatedAt: new Date().toISOString(),
  };
}

async function generateAiCapsule(
  dateKey: string,
  seed: string
): Promise<DailyCapsuleBundle | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  const modelsToTry = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

  // Vary thematic focus by seed so every shuffle explores fresh global/historical/future territory
  const themes = [
    "ancient Asian or Indian heritage weave, 20th-century Parisian pioneer, couture construction term, and earthy architectural palette",
    "futuristic bio-fabricated textile (mycelium, algae silk, spider silk, or bacterial cellulose), avant-garde contemporary designer, fashion-tech or circularity term, and futuristic metallic-organic palette",
    "traditional African, Andean, or Japanese craft textile, emerging global luxury designer, fashion business or merchandising term, and vibrant botanical palette",
    "historic European lace, jacquard, or velvet guild, iconic 1920s-1960s couturier (e.g. Paul Poiret, Jeanne Lanvin, Charles James, Madame Grès), surface design term, and gallery minimalist palette",
    "rare regional Indian handloom or embroidery cluster, visionary contemporary Indian or South Asian studio, draping/patternmaking term, and monsoon or desert spice palette",
  ];
  const theme = themes[hashString(`${dateKey}:${seed}`) % themes.length];

  const prompt = `Generate a completely unique, deeply researched ATELIER Daily Capsule for date ${dateKey} (edition seed: ${seed}).
Focus angle for this edition: ${theme}.
Return ONLY valid JSON (no markdown fences) matching this exact TypeScript shape:
{
  "craft": {
    "name": "Textile or bio-material name",
    "originState": "Region / Country (or Material Lab origin)",
    "region": "Specific cluster, city, or era",
    "technique": "2 concise sentences on how it is woven, dyed, or engineered",
    "keyMotifs": ["3 to 4 visual signatures or properties"],
    "niftTip": "1 sharp studio insight on using or identifying this textile",
    "giTagged": false,
    "era": "Historical era or Contemporary / 2026+ Bio-Material",
    "palette": ["#HEX1", "#HEX2", "#HEX3", "#HEX4"]
  },
  "designer": {
    "name": "Designer full name",
    "label": "Fashion house or studio name",
    "origin": "City, Country",
    "signatureStyle": "1-2 crisp sentences on aesthetic codes",
    "milestone": "Key historic or contemporary breakthrough",
    "notableWork": "Iconic garment or collection",
    "niftNote": "1 actionable studio takeaway for creatives",
    "accentHex": "#HEXCOLOR"
  },
  "term": {
    "term": "Fashion, textile, business, or fashion-tech term",
    "pronunciation": "/phonetic/",
    "originLanguage": "Language or discipline origin",
    "category": "e.g. Couture Technique, Fashion-Tech, Sustainability, Business",
    "definition": "Clear 1-2 sentence authoritative definition",
    "example": "Concrete runway, brand, or industry example",
    "catTip": "1 practical studio application tip"
  },
  "palette": {
    "title": "Poetic editorial palette title",
    "seasonMood": "Season / Aesthetic mood",
    "swatches": [
      { "name": "Color 1", "hex": "#HEX1", "role": "Hero" },
      { "name": "Color 2", "hex": "#HEX2", "role": "Canvas" },
      { "name": "Color 3", "hex": "#HEX3", "role": "Accent" },
      { "name": "Color 4", "hex": "#HEX4", "role": "Shadow" }
    ],
    "sketchPrompt": "1 evocative creative design brief sentence using these 4 hues",
    "timeLimitMinutes": 25,
    "mediumSuggestion": "Suggested sketching or digital medium"
  }
}`;

  const hexClean = (val: unknown, fallback: string) =>
    typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val.trim())
      ? val.trim().toUpperCase()
      : fallback;

  for (const modelName of modelsToTry) {
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.85,
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`${modelName} timeout`)), 9000)
        ),
      ]);

      const raw = response.text?.trim();
      if (!raw) continue;
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) continue;

      const parsed = JSON.parse(match[0]) as Partial<DailyCapsuleBundle>;
      if (
        !parsed.craft?.name ||
        !parsed.designer?.name ||
        !parsed.term?.term ||
        !parsed.palette?.title
      ) {
        continue;
      }

      const uid = `${dateKey}-${seed}`;
      return {
        dateKey,
        seed,
        generatedBy: "ai",
        generatedAt: new Date().toISOString(),
        craft: {
          id: `ai-craft-${uid}`,
          name: stripHtml(parsed.craft.name),
          originState: stripHtml(parsed.craft.originState) || "Global Archive",
          region: stripHtml(parsed.craft.region) || "International",
          technique: stripHtml(parsed.craft.technique),
          keyMotifs: Array.isArray(parsed.craft.keyMotifs)
            ? parsed.craft.keyMotifs.map((m) => stripHtml(String(m))).slice(0, 4)
            : ["Woven structure", "Tactile finish"],
          niftTip: stripHtml(parsed.craft.niftTip),
          giTagged: Boolean(parsed.craft.giTagged),
          era: stripHtml(parsed.craft.era) || "Archive",
          palette: Array.isArray(parsed.craft.palette)
            ? parsed.craft.palette
                .slice(0, 4)
                .map((h, i) => hexClean(h, ["#B84A39", "#E6DAC6", "#556146", "#1B1A19"][i]))
            : ["#B84A39", "#E6DAC6", "#556146", "#1B1A19"],
        },
        designer: {
          id: `ai-designer-${uid}`,
          name: stripHtml(parsed.designer.name),
          label: stripHtml(parsed.designer.label) || stripHtml(parsed.designer.name),
          origin: stripHtml(parsed.designer.origin) || "Global",
          signatureStyle: stripHtml(parsed.designer.signatureStyle),
          milestone: stripHtml(parsed.designer.milestone),
          notableWork: stripHtml(parsed.designer.notableWork),
          niftNote: stripHtml(parsed.designer.niftNote),
          accentHex: hexClean(parsed.designer.accentHex, "#2F3E5C"),
        },
        term: {
          id: `ai-term-${uid}`,
          term: stripHtml(parsed.term.term),
          pronunciation: stripHtml(parsed.term.pronunciation) || "",
          originLanguage: stripHtml(parsed.term.originLanguage) || "Fashion Industry",
          category: stripHtml(parsed.term.category) || "Lexicon",
          definition: stripHtml(parsed.term.definition),
          example: stripHtml(parsed.term.example),
          catTip: stripHtml(parsed.term.catTip),
        },
        palette: {
          id: `ai-palette-${uid}`,
          title: stripHtml(parsed.palette.title),
          seasonMood: stripHtml(parsed.palette.seasonMood) || "Editorial Mood",
          swatches: Array.isArray(parsed.palette.swatches) && parsed.palette.swatches.length >= 4
            ? parsed.palette.swatches.slice(0, 4).map((s, i) => ({
                name: stripHtml(s.name) || `Tone ${i + 1}`,
                hex: hexClean(s.hex, ["#B84A39", "#E6DAC6", "#556146", "#1B1A19"][i]),
                role: stripHtml(s.role) || "Accent",
              }))
            : DAILY_COLOR_PROMPTS[0].swatches,
          sketchPrompt: stripHtml(parsed.palette.sketchPrompt),
          timeLimitMinutes: Number(parsed.palette.timeLimitMinutes) || 25,
          mediumSuggestion:
            stripHtml(parsed.palette.mediumSuggestion) || "Mixed media / digital sketch",
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("429") ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.toLowerCase().includes("quota")
      ) {
        return null;
      }
      // Try next model
    }
  }

  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateKey =
    searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const seed = (searchParams.get("refresh") || "daily").trim();
  const cacheKey = `${dateKey}:${seed}`;

  const cached = capsuleCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json(cached.data, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=172800",
      },
    });
  }

  const aiCapsule = await generateAiCapsule(dateKey, seed);
  const bundle = aiCapsule || buildArchiveFallbackCapsule(dateKey, seed);

  capsuleCache.set(cacheKey, {
    data: bundle,
    expiresAt: Date.now() + CAPSULE_CACHE_TTL_MS,
  });
  if (capsuleCache.size > 150) {
    const first = capsuleCache.keys().next().value;
    if (first) capsuleCache.delete(first);
  }

  return NextResponse.json(bundle, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=172800",
    },
  });
}
