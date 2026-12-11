# Notes for `src/`

- /llms.txt and /sitemap.xml are generated from src/lib (site, content, i18n); robots.txt allows search and AI crawlers.
- No analytics, cookies or third-party trackers on the site.
- AboutStage: fanned photo stack beside a signature bento (foil-edged dark story card, stat tiles with score ring and clock dials, address key-card); colours only from tokens (--forest, --gold, --accent); its in-view effects hang off data-live on .about-bento, and SSR shows final values.
- StayExperience.tsx holds the homepage photo explorer and information sections; its photo selection is user-directed and does not simulate booking availability.
- #erleben `si-*` editorial space index: one active space, CSS clip-path photo reveal and grid-rows accordion, no timers or rotation, off under reduced motion.
- #reiseinfo `sg-*` stage: photo accordion (six panels in a row on desktop, stacked strips up to 1023px), one open panel with a glass text card; every chapter text stays in the prerendered HTML (hidden attribute), selection is click/keys only, no timers, seals or cinematic overlays.
- Amenities render as the `amen-*` bento (rooms page only; the homepage skips it to avoid repeating the spaces explorer); items at index 0 and 5 are the dark feature tiles, so keep item order identical across languages.
- #umgebung `nearby-*`: distances come only from pages.distances.items; "m" values become stat tiles, others a bar list scaled to the largest value; no bearings, routes or walking times are implied.
