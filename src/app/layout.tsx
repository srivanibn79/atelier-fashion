import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const SITE_URL = "https://atelier-fashion-azure.vercel.app/";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ATELIER — Daily Fashion, Design & Industry Intelligence",
  description:
    "An editorial daily fashion, design, and industry intelligence hub featuring live global wire feeds, Indian textile archives, interactive 3D lexicon flashcards, daily creative briefs, and a personal moodboard.",
  applicationName: "ATELIER",
  verification: {
    google: "ZYsXlhhwgrYfkBXqhuz9WIbXEUD9JOFYSe1xZoHl3mo",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ATELIER",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "ATELIER",
    title: "ATELIER — Fashion, Design & Industry Intelligence",
    description:
      "An infinite fashion, design & industry intelligence platform spanning Past History, Present Industry, and Future Developments.",
    images: [
      {
        url: "/atelier-logo.png",
        width: 512,
        height: 512,
        alt: "ATELIER — Fashion, Design & Industry Intelligence",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "ATELIER — Fashion, Design & Industry Intelligence",
    description:
      "An infinite fashion, design & industry intelligence platform spanning Past History, Present Industry, and Future Developments.",
    images: ["/atelier-logo.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F9F8F6" },
    { media: "(prefers-color-scheme: dark)", color: "#0C0B0A" },
  ],
};

const brandJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://atelier-fashion-azure.vercel.app/#organization",
      name: "ATELIER",
      url: "https://atelier-fashion-azure.vercel.app/",
      logo: "https://atelier-fashion-azure.vercel.app/atelier-logo.png",
      founder: {
        "@type": "Person",
        name: "Srivani B N",
      },
      sameAs: ["https://github.com/srivanibn79/atelier-fashion"],
    },
    {
      "@type": "WebSite",
      "@id": "https://atelier-fashion-azure.vercel.app/#website",
      name: "ATELIER",
      alternateName: "ATELIER — Fashion, Design & Industry Intelligence",
      url: "https://atelier-fashion-azure.vercel.app/",
      publisher: {
        "@id": "https://atelier-fashion-azure.vercel.app/#organization",
      },
    },
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('atelier.theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${plusJakarta.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(brandJsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-canvas text-primary-ink antialiased selection:bg-[#B84A39] selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
