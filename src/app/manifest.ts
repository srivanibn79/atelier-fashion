import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ATELIER — Fashion, Design & Industry Intelligence",
    short_name: "ATELIER",
    description:
      "An infinite, editorial-grade fashion, textile, architecture & trend intelligence platform spanning Past History, Present Industry, and Future Developments.",
    start_url: "/",
    display: "standalone",
    theme_color: "#0C0B0A",
    background_color: "#0C0B0A",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/atelier-logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
