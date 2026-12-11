# Notes for `src/`

- /llms.txt and /sitemap.xml are generated from src/lib (site, content, i18n); robots.txt allows search and AI crawlers.
- No analytics, cookies or third-party trackers on the site.
- AboutStage: fanned photo stack beside a signature bento (foil-edged dark story card, stat tiles with score ring and clock dials, address key-card); colours only from tokens (--forest, --gold, --accent); its in-view effects hang off data-live on .about-bento, and SSR shows final values.
- StayExperience.tsx holds the homepage photo explorer and information sections; its photo selection is user-directed and does not simulate booking availability.
- #erleben `si-*` editorial space index: one active space, CSS clip-path photo reveal and grid-rows accordion, no timers or rotation, off under reduced motion.
- #reiseinfo `sg-*` stage: desktop photo accordion (≥1024px), a tablet postcard stack (768–1023px, drag via native pointer listeners) and phone photo-accordion cards (tap opens one, photo grows, text expands; no stack, no swipe); title words cascade in once via .sg-w and opened topic copy rises in (CSS only, off under reduced motion); every chapter text stays in the prerendered HTML, no timers, seals or cinematic overlays.
- Amenities render as the `amen-*` bento (rooms page only; the homepage skips it to avoid repeating the spaces explorer); items at index 0 and 5 are the dark feature tiles, so keep item order identical across languages.
- #umgebung `nearby-*`/`dx-*`: distances come only from pages.distances.items, sorted by distance; one selected place drives a count-up readout and a compressed sqrt scale (one axis only); zone chips and the stats strip are computed from the same list; desktop opens on a forest-tinted garden panorama with the stats as its glass base; phones get their own layout (light heading, full-bleed photo postcard, swipeable stat and distance cards, no scale); no bearings, routes or walking times are implied.
