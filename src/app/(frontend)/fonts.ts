import localFont from "next/font/local";

/** Arabic glyphs only; Latin characters inside Arabic text fall back to Inter. */
export const plexArabic = localFont({
  src: [
    { path: "../../fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

export const inter = localFont({
  src: [
    { path: "../../fonts/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/inter-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

/** Arabic display serif for headings (bold only, to keep the download small). */
export const amiri = localFont({
  src: [{ path: "../../fonts/amiri-arabic-700-normal.woff2", weight: "700", style: "normal" }],
  variable: "--font-amiri",
  display: "swap",
  preload: false,
});

/** Latin display serif for headings and the wordmark. */
export const cormorant = localFont({
  src: [
    { path: "../../fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/cormorant-garamond-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../fonts/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});
