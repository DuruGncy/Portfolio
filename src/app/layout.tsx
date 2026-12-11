import type { Metadata } from "next";
import { Mona_Sans, Atkinson_Hyperlegible_Next, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SmoothScrollProvider } from "@/components/smooth-scroll";
import { AmbientBackground } from "@/components/AmbientBackground";
import { SkipLink } from "@/components/nav/SkipLink";
import { Navbar } from "@/components/nav/Navbar";
import { AssistantProvider } from "@/components/ai/ElevenLabsConversation";
import { FloatingAssistant } from "@/components/ai/FloatingAssistant";
import { ProgressRail } from "@/components/ui/ProgressRail";
import { siteMetadata, personJsonLd } from "@/lib/seo";

// Self-hosted via next/font → no external requests, no layout shift.
// Mona Sans is loaded as a variable font with its width axis too, so the hero
// name can morph weight *and* width per letter (see DynamicWeight).
const display = Mona_Sans({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

// Atkinson Hyperlegible Next: drawn for legibility (distinct I/l/1, open
// counters) — kind to recruiters reading in a second language.
const sans = Atkinson_Hyperlegible_Next({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = siteMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // Default to dark (no-JS / SSR fallback). The boot script below rewrites
      // this before first paint; suppressHydrationWarning tells React to accept
      // the DOM the script produced instead of flagging a mismatch.
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable} antialiased`}
    >
      <head>
        {/* Flash-free theme: runs synchronously during HTML parse, before paint.
            localStorage present ⇒ explicit user choice (sticky); else follow OS. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem("theme");var t=s||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t);}catch(e){}})()`,
          }}
        />
        {/* Keep native controls / scrollbars in step with either theme. */}
        <meta name="color-scheme" content="dark light" />
        <script
          type="application/ld+json"
          // JSON-LD Person schema for recruiter tooling & rich results.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
        />
        {/* No-JS: never trap visitors behind the boot overlay, and reveal the
            grid immediately since the boot cue never fires without JS. */}
        <noscript>
          <style>{`.ambient-grid--pre{opacity:1!important}`}</style>
        </noscript>
      </head>
      <body>
        {/* Global animated background — sits behind all content. */}
        <AmbientBackground />
        <Providers>
          <SmoothScrollProvider>
            <SkipLink />
            <Navbar />
            {/* Stands in for the (hidden) native scrollbar. */}
            <ProgressRail />
            {/* One voice session, shared by the showcase section (in `children`)
                and the floating widget — so neither can open a second one. */}
            <AssistantProvider>
              {children}
              <FloatingAssistant />
            </AssistantProvider>
          </SmoothScrollProvider>
        </Providers>
      </body>
    </html>
  );
}
