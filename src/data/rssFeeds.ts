import type { ArticleCategory, SourceGroup } from "@/types";

export interface RssFeedConfig {
  id: string;
  name: string;
  url: string;
  sourceGroup: SourceGroup;
  defaultCategory: ArticleCategory;
  maxItems: number;
  eventTag?: string;
}

/**
 * Audited 17-source live RSS feed configuration covering Global Fashion Weeks,
 * Met Gala & Couture, Indian Fashion & Craft, Industry, and Design/Architecture.
 */
export const RSS_FEEDS: RssFeedConfig[] = [
  // Dedicated Global Fashion Weeks & Iconic Events
  {
    id: "paris-fashion-week",
    name: "Paris Fashion Week",
    url: "https://news.google.com/rss/search?q=Paris+Fashion+Week+OR+Haute+Couture+runway&hl=en-US&gl=US&ceid=US:en",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Runway & Fashion Weeks",
    maxItems: 6,
    eventTag: "Paris Fashion Week",
  },
  {
    id: "nyfw-lfw",
    name: "NYFW & London",
    url: "https://news.google.com/rss/search?q=New+York+Fashion+Week+OR+London+Fashion+Week&hl=en-US&gl=US&ceid=US:en",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Runway & Fashion Weeks",
    maxItems: 6,
    eventTag: "NYFW & LFW",
  },
  {
    id: "milan-fashion-week",
    name: "Milan Fashion Week",
    url: "https://news.google.com/rss/search?q=Milan+Fashion+Week+runway&hl=en-US&gl=US&ceid=US:en",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Runway & Fashion Weeks",
    maxItems: 5,
    eventTag: "Milan Fashion Week",
  },
  {
    id: "met-gala-couture",
    name: "Met Gala & Couture",
    url: "https://news.google.com/rss/search?q=Met+Gala+OR+Costume+Institute+exhibition&hl=en-US&gl=US&ceid=US:en",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Met Gala & Couture",
    maxItems: 7,
    eventTag: "Met Gala",
  },
  {
    id: "indian-couture-lfw",
    name: "Indian Couture & LFW",
    url: "https://news.google.com/rss/search?q=Lakme+Fashion+Week+OR+India+Couture+Week+OR+Sabyasachi&hl=en-IN&gl=IN&ceid=IN:en",
    sourceGroup: "Indian Fashion & Craft",
    defaultCategory: "Indian Fashion",
    maxItems: 6,
    eventTag: "Lakmé Fashion Week",
  },

  // Global Fashion & Industry Publications
  {
    id: "vogue",
    name: "Vogue",
    url: "https://www.vogue.com/feed/fashion/rss",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Runway & Fashion Weeks",
    maxItems: 7,
  },
  {
    id: "bof",
    name: "Business of Fashion",
    url: "https://news.google.com/rss/search?q=site:businessoffashion.com&hl=en-US&gl=US&ceid=US:en",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Industry & Business",
    maxItems: 6,
  },
  {
    id: "wwd",
    name: "WWD",
    url: "https://wwd.com/feed/",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Industry & Business",
    maxItems: 6,
  },
  {
    id: "nyt-fashion",
    name: "NYT Fashion",
    url: "https://rss.nytimes.com/services/xml/rss/nyt/FashionandStyle.xml",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Runway & Fashion Weeks",
    maxItems: 6,
  },
  {
    id: "highsnobiety",
    name: "Highsnobiety",
    url: "https://www.highsnobiety.com/feeds/rss",
    sourceGroup: "Global Fashion & Industry",
    defaultCategory: "Runway & Fashion Weeks",
    maxItems: 4,
  },

  // Design & Architecture
  {
    id: "dezeen",
    name: "Dezeen",
    url: "https://www.dezeen.com/design/feed/",
    sourceGroup: "Design & Aesthetics",
    defaultCategory: "Design & Architecture",
    maxItems: 6,
  },
  {
    id: "designboom",
    name: "Designboom",
    url: "https://www.designboom.com/feed/",
    sourceGroup: "Design & Aesthetics",
    defaultCategory: "Design & Architecture",
    maxItems: 5,
  },
  {
    id: "wallpaper",
    name: "Wallpaper*",
    url: "https://www.wallpaper.com/feeds.xml",
    sourceGroup: "Design & Aesthetics",
    defaultCategory: "Design & Architecture",
    maxItems: 6,
  },

  // Indian Fashion & Craft Publications
  {
    id: "vogue-india",
    name: "Vogue India",
    url: "https://www.vogue.in/feed/rss",
    sourceGroup: "Indian Fashion & Craft",
    defaultCategory: "Indian Fashion",
    maxItems: 6,
  },
  {
    id: "homegrown",
    name: "Homegrown",
    url: "https://news.google.com/rss/search?q=site:homegrown.co.in+fashion+OR+design&hl=en-IN&gl=IN&ceid=IN:en",
    sourceGroup: "Indian Fashion & Craft",
    defaultCategory: "Indian Fashion",
    maxItems: 5,
  },
  {
    id: "ad-india",
    name: "Architectural Digest India",
    url: "https://www.architecturaldigest.in/feed/rss",
    sourceGroup: "Indian Fashion & Craft",
    defaultCategory: "Design & Architecture",
    maxItems: 5,
  },
  {
    id: "sustainability-tech",
    name: "Future Textiles Wire",
    url: "https://news.google.com/rss/search?q=sustainable+fashion+OR+biomaterial+textile+OR+AI+fashion+design&hl=en-US&gl=US&ceid=US:en",
    sourceGroup: "Future & Fashion-Tech",
    defaultCategory: "Sustainability & Tech",
    maxItems: 6,
    eventTag: "Sustainability & Tech",
  },
];
