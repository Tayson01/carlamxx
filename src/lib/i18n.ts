export type Lang = "de" | "en";
export type PageKey = "home" | "rooms" | "gallery" | "location" | "faq" | "contact" | "imprint" | "privacy";

/** URL of every page in both languages. German lives at the root, English under /en/. */
export const PATHS = {
  home: { de: "/", en: "/en/" },
  rooms: { de: "/zimmer", en: "/en/rooms" },
  gallery: { de: "/galerie", en: "/en/gallery" },
  location: { de: "/lage", en: "/en/location" },
  faq: { de: "/faq", en: "/en/faq" },
  contact: { de: "/kontakt", en: "/en/contact" },
  imprint: { de: "/impressum", en: "/en/imprint" },
  privacy: { de: "/datenschutz", en: "/en/privacy" },
} as const satisfies Record<PageKey, Record<Lang, string>>;

export const PAGE_KEYS = Object.keys(PATHS).filter((k): k is PageKey => k in PATHS);
/** Legal pages stay out of the sitemap and carry noindex until the owner's data is filled in. */
export const INDEXED_PAGES: PageKey[] = ["home", "rooms", "gallery", "location", "faq", "contact"];

export const langFromPath = (pathname: string): Lang => (/^\/en(\/|$)/.test(pathname) ? "en" : "de");
