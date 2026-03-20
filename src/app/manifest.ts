import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Securejung",
    short_name: "Securejung",
    description:
      "Passive AI-powered website security reviews with prioritized defensive guidance.",
    start_url: "/",
    display: "standalone",
    background_color: "#060816",
    theme_color: "#060816",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}