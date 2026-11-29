export type FeedCategory =
  | "All"
  | "Runway & Fashion Weeks"
  | "Met Gala & Couture"
  | "Indian Fashion"
  | "Industry & Business"
  | "Design & Architecture"
  | "Sustainability & Tech";

export type ArticleCategory = Exclude<FeedCategory, "All">;

export type SourceGroup =
  | "Global Fashion & Industry"
  | "Design & Aesthetics"
  | "Indian Fashion & Craft"
  | "Future & Fashion-Tech";

export type EditorialTone =
  | "terracotta"
  | "olive"
  | "obsidian"
  | "sand"
  | "indigo"
  | "ochre";

export interface Article {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  sourceGroup: SourceGroup;
  category: ArticleCategory;
  publishedAt: string;
  imageUrl?: string;
  author?: string;
  tags: string[];
  readingTimeMinutes: number;
  accentTone: EditorialTone;
  isFallback?: boolean;
}

export interface FeedApiResponse {
  articles: Article[];
  fetchedAt: string;
  liveSourcesCount: number;
  totalSourcesConfigured: number;
  usingFallback: boolean;
}

export interface IndianCraftCard {
  id: string;
  name: string;
  originState: string;
  region: string;
  technique: string;
  keyMotifs: string[];
  niftTip: string;
  giTagged: boolean;
  era: string;
  palette: string[];
}

export interface DesignerSpotlightCard {
  id: string;
  name: string;
  label: string;
  origin: string;
  signatureStyle: string;
  milestone: string;
  notableWork: string;
  niftNote: string;
  accentHex: string;
}

export interface FashionTermCard {
  id: string;
  term: string;
  pronunciation: string;
  originLanguage: string;
  category: string;
  definition: string;
  example: string;
  catTip: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
  role: string;
}

export interface DailyColorPromptCard {
  id: string;
  title: string;
  seasonMood: string;
  swatches: ColorSwatch[];
  sketchPrompt: string;
  timeLimitMinutes: number;
  mediumSuggestion: string;
}

export interface DailyCapsuleBundle {
  dateKey: string;
  seed: string;
  generatedBy: "ai" | "archive";
  craft: IndianCraftCard;
  designer: DesignerSpotlightCard;
  term: FashionTermCard;
  palette: DailyColorPromptCard;
  generatedAt: string;
}

export type SavedItemKind =
  | "article"
  | "craft"
  | "designer"
  | "term"
  | "palette"
  | "artifact"
  | "image";

export interface SavedItem {
  id: string;
  kind: SavedItemKind;
  savedAt: string;
  readLater: boolean;
  note: string;
  tags: string[];
  title: string;
  subtitle: string;
  category: string;
  imageUrl?: string;
  url?: string;
  accentHex?: string;
  swatches?: ColorSwatch[];
  article?: Article;
}

export type NavTab = "home" | "nift" | "archive" | "moodboard" | "saved";

export interface TimelineContext {
  past?: string;
  present?: string;
  future?: string;
}

export interface CitationSource {
  title: string;
  url: string;
  domain?: string;
}

export interface MetArtifact {
  objectID: number;
  title: string;
  objectDate: string;
  culture: string;
  artistDisplayName: string;
  medium: string;
  classification: string;
  imageUrl: string;
  highResImageUrl?: string;
  objectURL: string;
  department: string;
  eraTag?: string;
}

export type ArchiveEra =
  | "18th Century"
  | "19th Century"
  | "1920s"
  | "1950s"
  | "1990s"
  | "Indian Textiles";

export interface ArchiveApiResponse {
  era: ArchiveEra;
  artifacts: MetArtifact[];
  totalAvailable: number;
  fetchedAt: string;
  fromFallback?: boolean;
}

export interface FutureSignal {
  id: string;
  title: string;
  horizon: string;
  pillar: "Bio-Materials" | "AI & 3D Design" | "Circular Textiles" | "Season Forecast";
  summary: string;
  keyInnovators: string[];
}

export interface FutureApiResponse {
  signals: FutureSignal[];
  articles: Article[];
  generatedBy: "ai" | "curated";
  fetchedAt: string;
}

export interface WikiSpotlight {
  title: string;
  description?: string;
  extract: string;
  thumbnailUrl?: string;
  pageUrl: string;
}

export interface AtelierAnswer {
  title: string;
  answer: string;
  timeline?: TimelineContext;
  highlights: string[];
  citations?: CitationSource[];
  sourceLabel: string;
  mode: "ai" | "synthesis";
  thumbnailUrl?: string;
  referenceUrl?: string;
  referenceLabel?: string;
}

export interface NiftSearchMatches {
  crafts: IndianCraftCard[];
  designers: DesignerSpotlightCard[];
  terms: FashionTermCard[];
  palettes: DailyColorPromptCard[];
}

export interface SearchImage {
  id: string;
  title: string;
  thumbnailUrl: string;
  fullUrl: string;
  sourceName: "Wikimedia Commons" | "Openverse" | "The Met Museum";
  creator?: string;
  sourceUrl: string;
  license?: string;
}

export interface SearchApiResponse {
  query: string;
  cleanQuery: string;
  isVisualQuery: boolean;
  atelierAnswer: AtelierAnswer | null;
  spotlight: WikiSpotlight | null;
  images: SearchImage[];
  museumArtifacts: MetArtifact[];
  niftMatches: NiftSearchMatches;
  articles: Article[];
  searchedAt: string;
}
