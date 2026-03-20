import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";

import { Providers } from "@/components/providers";
import { absoluteUrl } from "@/lib/utils";

import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(absoluteUrl("/")),
  applicationName: "Securejung",
  title: {
    default: "Securejung | Passive AI Website Security Reviews",
    template: "%s | Securejung",
  },
  description:
    "Securejung turns passive website security signals into prioritized, plain-English recommendations for modern teams.",
  keywords: [
    "website security",
    "security headers",
    "passive scan",
    "Supabase SaaS",
    "cybersecurity dashboard",
  ],
  alternates: {
    canonical: absoluteUrl("/"),
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Securejung",
    description:
      "AI-powered, passive website security reviews with clean findings, score trends, and hardening guidance.",
    url: absoluteUrl("/"),
    siteName: "Securejung",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Securejung",
    description:
      "Passive website security analysis with prioritized next steps and premium reporting.",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#060816",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} dark`}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}