import type { KeyboardEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Bath, Car, Check, Compass, MapPin, Plane, ReceiptText, Users, Utensils } from "lucide-react";
import { COPY } from "@/lib/content";
import { PATHS, type Lang } from "@/lib/i18n";
import { photo } from "@/lib/gallery";
import { glowAt, useArrowKeys } from "./interaction";
import { FULL_ADDRESS, PROPERTY } from "@/lib/site";
import { MapEmbed } from "@/components/haus/blocks";
import { BookingLink, Photo, btn } from "@/components/haus/ui";

/** Homepage spaces: sibling of the "Das Gästehaus" bento (dark signature card, tilt tiles) with a revealing photo; user-selected, no timers. */
export function StayExperience({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const items = c.experience.items;
  const n = items.length;
  const [active, setActive] = useState(0);
  const item = items[active] ?? items[0]!;
  const next = items[(active + 1) % n]!;
  const go = (d: number) => setActive(a => (a + d + n) % n);
  const touchX = useRef<number | null>(null);
  const bentoRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = bentoRef.current;
    if (!el || typeof IntersectionObserver === "undefined") { setLive(true); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setLive(true); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const keysRef = useRef<HTMLDivElement>(null);
  useArrowKeys(keysRef, go);

  const words = c.experience.title.replace("\n", " ").split(" ");
  const titleA = words.slice(0, -3).join(" ");
  const titleB = words.slice(-3).join(" ");

  return (
    <section className="editorial-section relative" id="erleben">
      <div className="container-page">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="eyebrow mx-auto">{c.experience.label}</p>
          <h2 className="editorial-title mt-5">{titleA} <em className="text-accent">{titleB}</em></h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{c.experience.intro}</p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-[1fr_1.1fr] lg:gap-5" ref={keysRef}>
          <div className="contact-card reveal order-1 p-3 sm:p-4 lg:order-2">
            <div className="si-frame"
              onTouchStart={e => { touchX.current = e.touches[0]?.clientX ?? null; }}
              onTouchEnd={e => { const x = e.changedTouches[0]?.clientX; if (touchX.current !== null && x !== undefined && Math.abs(x - touchX.current) > 40) go(x < touchX.current ? 1 : -1); touchX.current = null; }}>
              {items.map((entry, i) => (
                <div key={entry.id} className="si-layer" data-on={i === active ? "true" : "false"} aria-hidden={i !== active}>
                  <Photo img={photo(entry.photo)} alt={entry.subtitle} sizes="(min-width: 1024px) 50vw, 100vw" />
                </div>
              ))}
              <div aria-hidden className="si-shade" />
              <button type="button" className="si-peek" onClick={() => go(1)} aria-label={next.subtitle}>
                <span key={`pk-${active}`} className="si-peek-img"><Photo img={photo(next.photo)} alt="" sizes="120px" /></span>
                <span className="si-peek-text"><span>0{((active + 1) % n) + 1}</span>{next.subtitle}</span>
                <ArrowRight aria-hidden className="size-4 shrink-0" />
              </button>
              <div aria-hidden className="si-caption">
                <span key={`cap-${active}`} className="si-caption-name">{item.subtitle}</span>
                <span className="si-count"><b key={`c-${active}`}>0{active + 1}</b> / 0{n}</span>
              </div>
              <div aria-hidden className="si-progress" style={{ "--p": (active + 1) / n }}><span /></div>
            </div>
          </div>

          <div ref={bentoRef} data-live={live} onPointerMove={glowAt} className="about-bento order-2 grid content-start gap-4 lg:order-1 lg:gap-5">
            <div className="about-sig si-sig reveal p-6 sm:p-8" data-glow aria-live="polite">
              <span className="about-sig-glow" aria-hidden />
              <span className="about-sig-spot" aria-hidden />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="about-sig-label"><span className="about-sig-dot" aria-hidden />0{active + 1} · {item.subtitle}</p>
                <div className="flex gap-2">
                  <button type="button" className="si-arrow" aria-label="←" onClick={() => go(-1)}><ArrowLeft className="size-4" /></button>
                  <button type="button" className="si-arrow" aria-label="→" onClick={() => go(1)}><ArrowRight className="size-4" /></button>
                </div>
              </div>
              <div key={item.id}>
                <h3 className="si-sig-title mt-6">{item.title.split(" ").map((w, i) => <span key={i} className="si-word"><span style={{ "--i": i }}>{w}</span></span>)}</h3>
                <p className="about-sig-quote si-sig-text mt-4">{item.text.split(" ").map((w, i) => <span key={i} className="about-sig-word" style={{ animationDelay: `${200 + i * 22}ms` }}>{w} </span>)}</p>
                <div className="about-sig-langs mt-7 flex flex-wrap items-center justify-between gap-4 pt-5">
                  <ul className="flex flex-wrap gap-2">{item.tags.map((tag, t) => <li key={tag} className="about-sig-chip si-chip" style={{ "--i": t }}><Check aria-hidden className="mr-1 inline size-3" />{tag}</li>)}</ul>
                  <Link to={PATHS.gallery[lang]} search={{ k: item.id }} className="about-sig-more">
                    {c.experience.explore}<span className="about-sig-more-icon" aria-hidden><ArrowUpRight className="size-4" /></span>
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4 lg:gap-5" role="group" aria-label={c.experience.label}>
              {items.map((entry, i) => (
                <button key={entry.id} type="button" data-glow data-n={`0${i + 1}`} aria-pressed={i === active} onClick={() => setActive(i)}
                  className={`about-stat si-tile reveal p-3 text-left sm:p-4${i === active ? " is-score" : ""}`}>
                  <span className="si-tile-img"><Photo img={photo(entry.photo)} alt="" sizes="80px" /></span>
                  <span className="about-stat-label mt-3">{entry.subtitle}</span>
                  <span className="si-tile-bar" aria-hidden><span /></span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const GUIDE_ICONS = { bath: Bath, parking: Car, plane: Plane, family: Users, food: Utensils, receipt: ReceiptText };
const isGuideKey = (k: string): k is keyof typeof GUIDE_ICONS => k in GUIDE_ICONS;
const GUIDE_PHOTOS: Record<keyof typeof GUIDE_ICONS, string> = { bath: "bath-14", parking: "house-01", plane: "garden-07", family: "rooms-14", food: "kitchen-01", receipt: "lounge-13" };

/** Guest guide: photo accordion — six real photos side by side (stacked on phones), one opens with a glass card; user-selected only, all text prerendered. */
export function StayGuide({ lang, children }: { lang: Lang; children?: ReactNode }) {
  const c = COPY[lang];
  const g = c.stayGuide;
  const cards = g.cards;
  const n = cards.length;
  const [active, setActive] = useState(0);
  const deckRef = useRef<HTMLDivElement>(null);
  const select = (index: number, focus = false) => {
    const k = (index + n) % n;
    setActive(k);
    const panel = deckRef.current?.children[k];
    if (!(panel instanceof HTMLElement)) return;
    if (focus) panel.querySelector("button")?.focus({ preventScroll: true });
  };
  // Phone stack: drag the front card sideways to flip to the next/previous topic; vertical moves keep scrolling the page.
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const mq = window.matchMedia("(min-width: 768px) and (max-width: 1023px)");
    let card: HTMLElement | null = null;
    let x0 = 0, y0 = 0, dx = 0, locked = false;
    const down = (e: PointerEvent) => {
      if (!mq.matches || !(e.target instanceof Element)) return;
      card = e.target.closest<HTMLElement>('.sg-panel[data-on="true"]');
      x0 = e.clientX; y0 = e.clientY; dx = 0; locked = false;
    };
    const move = (e: PointerEvent) => {
      if (!card) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!locked) {
        if (Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) { card = null; return; }
        if (Math.abs(mx) < 8) return;
        locked = true;
        card.dataset["drag"] = "true";
      }
      dx = mx;
      card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
    };
    const up = () => {
      if (!card) return;
      const el = card;
      card = null;
      el.style.transform = "";
      delete el.dataset["drag"];
      if (Math.abs(dx) > 64) setActive(a => (a + (dx < 0 ? 1 : -1) + n) % n);
    };
    deck.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      deck.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [n]);
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? active + 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? active - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (to === null) return;
    e.preventDefault();
    select(to, true);
  };
  const [titleA, titleB] = g.title.split("\n");
  return (
    <section id="reiseinfo" className="stay-guide-stage editorial-section relative isolate">
      <div className="container-page">
        <div className="sg-head">
          <div className="reveal">
            <p className="sg-eyebrow"><span aria-hidden />{g.label}</p>
            <h2 className="sg-title mt-5"><span className="sg-title-line">{titleA?.split(" ").map((w, i) => <span key={i} className="sg-w"><span style={{ "--w": i }}>{w}</span>{" "}</span>)}</span>{titleB && <em>{titleB.split(" ").map((w, i) => <span key={i} className="sg-w"><span style={{ "--w": i + (titleA?.split(" ").length ?? 0) }}>{w}</span>{" "}</span>)}</em>}</h2>
          </div>
          <p className="sg-intro">{g.intro}</p>
        </div>

        <div ref={deckRef} className="sg-deck reveal" role="group" aria-label={g.label}>
          {cards.map((card, i) => {
            const on = i === active;
            const d = (i - active + n) % n;
            const Icon = isGuideKey(card.icon) ? GUIDE_ICONS[card.icon] : Check;
            return (
              <article key={card.icon} className="sg-panel" data-on={on ? "true" : "false"} data-pos={d === n - 1 ? "out" : d > 2 ? "hide" : "stack"} style={{ "--d": Math.min(d, 2) }}>
                <div className="sg-photo"><Photo img={photo(isGuideKey(card.icon) ? GUIDE_PHOTOS[card.icon] : "house-01")} alt="" sizes="(min-width: 1024px) 50vw, 100vw" /></div>
                <span aria-hidden className="sg-shade" />
                <button type="button" className="sg-hit" id={`guide-tab-${i}`} aria-expanded={on} aria-controls={`guide-panel-${i}`} aria-labelledby={`guide-title-${i}`} onClick={() => select(i)} onKeyDown={onKey} />
                <span aria-hidden className="sg-num">0{i + 1}<i> / 0{n}</i></span>
                <span aria-hidden className="sg-icon"><Icon strokeWidth={1.4} /></span>
                <div className="sg-copy">
                  <h3 id={`guide-title-${i}`}>{card.title.split(" ").map((word, index) => <span className="sg-topic-word" key={index}><span style={{ "--w": index }}>{word}</span>{" "}</span>)}</h3>
                  <div id={`guide-panel-${i}`} role="region" aria-labelledby={`guide-title-${i}`} className="sg-body">
                    <p>{card.text}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="sg-nav reveal">
          <div className="sg-nav-icons">
            {cards.map((card, i) => {
              const Icon = isGuideKey(card.icon) ? GUIDE_ICONS[card.icon] : Check;
              return <button key={card.icon} type="button" aria-label={card.title} aria-pressed={i === active} data-on={i === active ? "true" : "false"} onClick={() => select(i)}><Icon strokeWidth={1.5} /></button>;
            })}
          </div>
          <span className="sg-nav-count" aria-live="polite"><b key={active}>0{active + 1}</b> / 0{n}</span>
          <button type="button" className="sg-nav-next" aria-label={g.next} onClick={() => select(active + 1)}><ArrowRight /></button>
        </div>

        <div className="sg-foot reveal">
          <p><span aria-hidden className="sg-dots">{cards.map((card, i) => <b key={card.icon} data-on={i === active ? "true" : "false"} />)}</span>{g.photoNote}</p>
          <BookingLink lang={lang} variant="primary">{c.cta.bookingCom}</BookingLink>
        </div>
        {children}
      </div>
    </section>
  );
}

const parseDistance = (text: string) => {
  const m = /^([\d.,]+)\s*(\S+)$/.exec(text.trim());
  return { value: m?.[1] ?? text, unit: m?.[2] ?? "", n: Number((m?.[1] ?? "0").replace(",", ".")) };
};

type Place = { name: string; value: string; unit: string; n: number; km: number };

const placesOf = (lang: Lang): Place[] => COPY[lang].pages.distances.items
  .map(([name, distance]) => { const d = parseDistance(distance); return { name, ...d, km: d.unit === "m" ? d.n / 1000 : d.n }; })
  .toSorted((a, b) => a.km - b.km);

const ZONES: ((km: number) => boolean)[] = [() => true, km => km < 1, km => km >= 1 && km <= 10, km => km > 10];

/** Counts a number up to `target` on change; SSR and reduced motion show the final value. */
function useCountUp(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    from.current = target;
    if (start === target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(target); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 700), e = 1 - (1 - k) ** 3;
      setShown(start + (target - start) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

/** Contour lines evoking the Swabian Alb; decorative only. */
function Contours() {
  return (
    <svg aria-hidden className="dx-contours" viewBox="0 0 400 400" preserveAspectRatio="none">
      {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M-20 ${80 + i * 52} C 80 ${40 + i * 50}, 160 ${140 + i * 46}, 250 ${90 + i * 52} S 380 ${60 + i * 54}, 430 ${110 + i * 50}`} style={{ "--nearby-i": i }} />)}
    </svg>
  );
}

/** Distance explorer: user-selected place and zone filter, one honest axis (compressed sqrt scale), no directions or travel times. */
function DistanceExplorer({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const places = placesOf(lang);
  const max = Math.max(1, ...places.map(p => p.km));
  const pos = (km: number) => Math.sqrt(km / max);
  const [active, setActive] = useState(0);
  const [zone, setZone] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const inZone = ZONES[zone] ?? (() => true);
  const visible = places.map((p, i) => ({ p, i })).filter(({ p }) => inZone(p.km));
  const step = (d: number) => {
    const at = visible.findIndex(v => v.i === active);
    const next = visible[(at + d + visible.length) % visible.length];
    if (next) setActive(next.i);
  };
  useArrowKeys(listRef, step);
  const cur = places[active] ?? places[0];
  const shown = useCountUp(cur?.n ?? 0);
  if (!cur) return null;
  const decimals = cur.value.includes(",") || cur.value.includes(".") ? 1 : 0;
  const ticks = [1, 10, max];
  const pickZone = (z: number) => {
    setZone(z);
    const first = places.findIndex(p => (ZONES[z] ?? (() => true))(p.km));
    if (first >= 0 && !(ZONES[z] ?? (() => true))(cur.km)) setActive(first);
  };
  return (
    <div className="nearby-board reveal" data-glow onPointerMove={glowAt}>
      <span aria-hidden className="nearby-board-sheen" />
      <Contours />
      <div className="nearby-board-title"><MapPin aria-hidden className="size-5" /><h3>{c.pages.distances.title}</h3><span aria-hidden>Schwäbische Alb</span></div>
      <div className="dx-readout" aria-live="polite">
        <p key={active} className="dx-value"><span>{shown.toFixed(decimals).replace(".", cur.value.includes(",") ? "," : ".")}</span><small>{cur.unit}</small></p>
        <div className="dx-label"><p key={active}>{cur.name}</p><span>{c.stayGuide.fromHouse}</span></div>
      </div>
      <div className="dx-scale" role="img" aria-label={c.stayGuide.scaleLabel} style={{ "--dx-pos": pos(cur.km) }}>
        <span className="dx-track" />
        <span className="dx-fill" />
        <span className="dx-home"><MapPin aria-hidden className="size-3.5" /></span>
        {places.map((p, i) => <span key={p.name} className="dx-dot" data-on={i === active || undefined} data-dim={!inZone(p.km) || undefined} style={{ "--dx-at": pos(p.km) }} />)}
        <span className="dx-runner" />
        {ticks.map(t => <span key={t} className="dx-tick" style={{ "--dx-at": pos(t) }}>{t} km</span>)}
      </div>
      <div className="dx-zones" role="group" aria-label={c.pages.distances.title}>
        {c.stayGuide.zones.map((label, z) => (
          <button key={label} type="button" aria-pressed={z === zone} onClick={() => pickZone(z)}>
            {label}<span>{places.filter(p => (ZONES[z] ?? (() => true))(p.km)).length}</span>
          </button>
        ))}
      </div>
      <ul ref={listRef} className="dx-list" key={zone}>
        {visible.map(({ p, i }, k) => (
          <li key={p.name} style={{ "--nearby-i": k }}>
            <button type="button" className="dx-row" aria-pressed={i === active} onClick={() => setActive(i)}>
              <span aria-hidden className="nearby-index">{String(i + 1).padStart(2, "0")}</span>
              <span className="dx-name">{p.name}</span>
              <span className="dx-dist">{p.value}<small>{p.unit}</small></span>
              <span aria-hidden className="dx-bar"><span style={{ "--dx-at": pos(p.km) }} /></span>
            </button>
          </li>
        ))}
      </ul>
      <p className="nearby-note">{c.stayGuide.nearbyNote}</p>
    </div>
  );
}

/** Three facts computed from the distance list only. */
function NearbyStats({ lang }: { lang: Lang }) {
  const g = COPY[lang].stayGuide;
  const places = placesOf(lang);
  const near = places[0], far = places.at(-1);
  if (!near || !far) return null;
  const stats: [string, string, string][] = [
    [near.value + " " + near.unit, g.statNear, near.name],
    [String(places.filter(p => p.km < 1).length), g.statCount, "≤ 1 km"],
    [far.value + " " + far.unit, g.statFar, far.name],
  ];
  return (
    <dl className="nearby-stats reveal">
      {stats.map(([v, l, d], i) => <div key={l} style={{ "--nearby-i": i }}><dt>{l}</dt><dd><strong>{v}</strong><span>{d}</span></dd></div>)}
    </dl>
  );
}

/** Surroundings: consent-gated map beside a hospitality distance guide; no invented travel times. */
export function NearbyPlaces({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const words = c.boutique.region.split(" ");
  return (
    <section id="umgebung" className="nearby-stage editorial-section container-page">
      <div className="nearby-hero">
      <div aria-hidden className="nearby-hero-photo photo-depth" data-speed="0.06"><Photo img={photo("garden-03")} alt="" sizes="100vw" /></div>
      <div className="nearby-heading reveal">
        <div>
          <p className="eyebrow">{c.location.label}</p>
          <h2>{words.slice(0, -2).join(" ")} <em>{words.slice(-2).join(" ")}</em></h2>
        </div>
        <p>{c.location.text}</p>
      </div>
      <NearbyStats lang={lang} />
      </div>
      <div className="nearby-grid">
        <div className="nearby-story reveal">
          <div className="nearby-map-top"><span><MapPin aria-hidden className="size-4" />{c.contact.mapTitle}</span><span>Schwäbische Alb</span></div>
          <div className="nearby-map"><MapEmbed lang={lang} /></div>
          <div className="nearby-stay-strip">
            <div className="nearby-stay-photo"><Photo img={photo("garden-01")} alt={c.garden.imgAlt} sizes="120px" /></div>
            <div><p className="nearby-property">{PROPERTY.name}</p><p className="nearby-property-address">{FULL_ADDRESS}</p><ul className="nearby-activities">{c.stayGuide.activities.split(" · ").map(tag => <li key={tag}>{tag}</li>)}</ul></div>
            <Link to={PATHS.location[lang]} className={`${btn("outline", "sm")} nearby-location-icon`} aria-label={c.location.more} title={c.location.more}><ArrowUpRight aria-hidden className="size-4" /></Link>
          </div>
        </div>
        <DistanceExplorer lang={lang} />
      </div>
      <div className="nearby-official reveal">
        <p><Compass aria-hidden className="size-4" />{c.boutique.official}</p>
        <div>{[["Gammertingen", "https://www.gammertingen.de/"], ["Laucherttal", "https://www.laucherttal.de/"], ["Schwäbische Alb", "https://www.schwaebischealb.de/"]].map(([name, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{name}<ArrowUpRight aria-hidden className="size-4" /></a>)}</div>
      </div>
    </section>
  );
}
