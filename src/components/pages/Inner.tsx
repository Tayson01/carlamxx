import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { COPY } from "@/lib/content";
import { PATHS, type Lang } from "@/lib/i18n";
import { IMG } from "@/lib/images";
import { GALLERY, photo } from "@/lib/gallery";
import { OWNER, PROPERTY, FULL_ADDRESS } from "@/lib/site";
import { PageIntro, PageLayout } from "@/components/haus/Layout";
import { BookingBand, ICONS, ContactDetails, HouseRules, MapEmbed } from "@/components/haus/blocks";
import { FaqCenter } from "@/components/pages/FaqCenter";
import { ArrowLeft, ArrowRight, Bath } from "lucide-react";
import { useArrowKeys } from "@/components/pages/interaction";
import { AvailabilityLink, btn, Photo } from "@/components/haus/ui";

const ROOM_PHOTOS = GALLERY.filter((g) => g.cat === "rooms");
const BATH_SHOTS = ["bath-14", "bath-04", "bath-19"];
const SHARED = [["kitchen", "kitchen-01"], ["sofa", "lounge-13"], ["garden", "garden-01"]] as const;
const IN_ROOM = ["bed", "nosmoke", "wifi"];
const Words = ({ text }: { text: string }) => <>{text.split(" ").map((w, i) => <span key={i} className="rx-w" style={{ "--w": i }}>{w} </span>)}</>;
const pad = (n: number) => String(n).padStart(2, "0");

/** Real room photos, chosen by the visitor (buttons, thumbnails, arrow keys); no autoplay. */
function RoomViewer({ lang }: { lang: Lang }) {
  const c = COPY[lang]; const p = c.pages.rooms;
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const total = ROOM_PHOTOS.length;
  const step = (d: number) => setI((v) => (v + d + total) % total);
  useArrowKeys(ref, step);
  const cur = ROOM_PHOTOS[i];
  return (
    <div ref={ref} className="rx-viewer">
      <div className="rx-stagephoto">
        {cur && <img key={cur.id} src={cur.lg} srcSet={`${cur.sm} 640w, ${cur.lg} 1280w`} sizes="(min-width:1024px) 58vw, 100vw" alt={`${c.rooms.images[0]!.caption} ${pad(i + 1)}`} className="rx-stage-img" />}
        <div className="rx-stage-bar">
          <span className="rx-count" aria-live="polite"><b>{pad(i + 1)}</b> / {pad(total)}</span>
          <span className="rx-progress" aria-hidden><span style={{ width: `${((i + 1) / total) * 100}%` }} /></span>
          <button type="button" onClick={() => step(-1)} aria-label={p.prev} className="rx-arrow"><ArrowLeft className="size-4" /></button>
          <button type="button" onClick={() => step(1)} aria-label={p.next} className="rx-arrow"><ArrowRight className="size-4" /></button>
        </div>
      </div>
      <div className="rx-thumbs">
        {ROOM_PHOTOS.map((g, n) => (
          <button key={g.id} type="button" onClick={() => setI(n)} aria-pressed={n === i} aria-label={`${c.rooms.images[0]!.caption} ${pad(n + 1)}`} className="rx-thumb">
            <img src={g.sm} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function RoomsPage({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const p = c.pages.rooms;
  const items = c.amenities.items;
  const byIcon = (k: string) => items.find((a) => a.icon === k);
  const used = new Set<string>([...IN_ROOM, ...SHARED.map(([k]) => k)]);
  const chapters = [["zimmer", c.nav.rooms], ["baeder", p.bathTitle], ["gemeinsam", p.sharedTitle], ["ausstattung", c.boutique.amenities], ["buchen", c.booking.label]] as const;
  return (
    <PageLayout lang={lang} page="rooms">
      <PageIntro lang={lang} title={p.title} intro={p.intro} crumb={c.nav.rooms} img={photo("rooms-05")} facts={[[String(PROPERTY.rooms), c.introFacts.rooms], [String(ROOM_PHOTOS.length), c.introFacts.photos], [PROPERTY.checkInFrom, c.introFacts.checkIn]]} />
      <nav aria-label={c.nav.menu} className="rx-chapters">
        {chapters.map(([id, label], n) => <a key={id} href={`#${id}`}><span>{pad(n + 1)}</span>{label}</a>)}
      </nav>

      <section id="zimmer" className="rx-stage rx-sec container-page">
        <div className="rx-rooms">
          <RoomViewer lang={lang} />
          <div className="rx-copy">
            <p className="ph-eyebrow">01 · {c.nav.rooms}</p>
            <h2 className="ph-h2"><Words text={p.roomsTitle} /></h2>
            <p className="rx-lead">{p.roomsText}</p>
            <h3 className="rx-mini">{p.inRoom}</h3>
            <ul className="rx-points">
              {IN_ROOM.map((k) => { const a = byIcon(k); const Icon = ICONS[k] ?? Bath; return a && <li key={k}><span className="rx-ico"><Icon strokeWidth={1.5} aria-hidden /></span><div><b>{a.title}</b><p>{a.text}</p></div></li>; })}
            </ul>
            <div className="rx-cta"><AvailabilityLink lang={lang}>{c.cta.availability}</AvailabilityLink><Link to={PATHS.gallery[lang]} search={{ k: "rooms" }} className="editorial-link">{c.nav.gallery}<ArrowRight className="size-4" /></Link></div>
          </div>
        </div>
        <dl className="rx-facts">
          {c.facts.map((f, n) => <div key={f.label} style={{ "--w": n }}><dd>{f.value}</dd><dt>{f.label}</dt></div>)}
        </dl>
      </section>

      <section id="baeder" className="rx-stage rx-sec rx-bath">
        <div className="container-page rx-bath-grid">
          <div className="rx-bath-copy">
            <p className="ph-eyebrow">02 · {p.bathTitle}</p>
            <h2 className="ph-h2"><Words text={p.bathTitle} /></h2>
            <p className="rx-bath-note"><Bath className="size-5 shrink-0" aria-hidden />{c.boutique.bathNote}</p>
            <p className="rx-lead">{p.bathText}</p>
            <Link to={PATHS.gallery[lang]} search={{ k: "bath" }} className="editorial-link">{c.nav.gallery}<ArrowRight className="size-4" /></Link>
          </div>
          <div className="rx-fan" aria-hidden>
            {BATH_SHOTS.map((id, n) => <div key={id} className="rx-fan-card" style={{ "--w": n }}><Photo img={photo(id)} alt="" sizes="(min-width:1024px) 22vw, 45vw" /></div>)}
          </div>
        </div>
      </section>

      <section id="gemeinsam" className="rx-stage rx-sec container-page">
        <div className="rx-head">
          <div><p className="ph-eyebrow">03 · {p.sharedTitle}</p><h2 className="ph-h2"><Words text={p.sharedTitle} /></h2></div>
          <p className="rx-lead">{p.sharedText}</p>
        </div>
        <ul className="rx-spaces">
          {SHARED.map(([k, id], n) => { const a = byIcon(k); const Icon = ICONS[k] ?? Bath; return a && (
            <li key={k} className="rx-space" style={{ "--w": n }}>
              <Photo img={photo(id)} alt={a.title} sizes="(min-width:1024px) 33vw, 100vw" />
              <div className="rx-space-body"><span className="rx-ico"><Icon strokeWidth={1.5} aria-hidden /></span><span className="rx-space-num">{pad(n + 1)}</span><h3>{a.title}</h3><p>{a.text}</p></div>
            </li>
          ); })}
        </ul>
      </section>

      <section id="ausstattung" className="rx-stage rx-sec ph-band">
        <div className="container-page">
          <div className="rx-head">
            <div><p className="ph-eyebrow">04 · {c.boutique.amenities}</p><h2 className="ph-h2"><Words text={p.moreTitle} /></h2></div>
            <div><h3 className="rx-mini">{p.ideal}</h3><ul className="ph-ideal mt-3">{p.idealItems.map((t, n) => <li key={t}><span>{pad(n + 1)}</span>{t}</li>)}</ul></div>
          </div>
          <ul className="rx-more">
            {items.filter((a) => !used.has(a.icon)).map((a, n) => { const Icon = ICONS[a.icon] ?? Bath; return (
              <li key={a.title} style={{ "--w": n }}><span className="rx-ico"><Icon strokeWidth={1.5} aria-hidden /></span><h3>{a.title}</h3><p>{a.text}</p></li>
            ); })}
          </ul>
        </div>
      </section>

      <div id="buchen" className="rx-anchor"><BookingBand lang={lang} /></div>
    </PageLayout>
  );
}

export function LocationPage({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const p = c.pages.location;
  return (
    <PageLayout lang={lang} page="location">
      <PageIntro lang={lang} title={p.title} intro={p.intro} crumb={c.nav.location} img={photo("garden-03")} facts={[[nearest(c.pages.distances.items), c.introFacts.nearest], [String(c.pages.distances.items.length), c.introFacts.places]]} />
      <section className="editorial-section container-page ph-split grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div className="reveal-media ph-frame aspect-[4/3]"><span className="ph-tag">Gammertingen · Lauchert</span><Photo img={IMG.region} alt={c.location.imgAlt} eager /></div>
        <div>
          <p className="ph-eyebrow">01</p><h2 className="reveal ph-h2">{p.areaTitle}</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{p.areaText}</p>
          <ul className="ph-highlights mt-8">
            {c.location.highlights.map((h) => (
              <li key={h.title}>
                <h3 className="text-2xl">{h.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{h.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="editorial-section ph-band">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <p className="ph-eyebrow">02</p><h2 className="reveal ph-h2">{p.getting}</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{p.gettingText}</p>
            <h3 className="eyebrow mt-10">{c.pages.distances.title}</h3>
            <dl className="ph-dist mt-4">
              {c.pages.distances.items.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">{c.stayGuide.nearbyNote}</p><div className="mt-8"><p className="mb-3 text-xs font-medium">{c.boutique.official}</p><div className="flex flex-wrap gap-5 text-xs underline underline-offset-4"><a href="https://www.gammertingen.de/" target="_blank" rel="noopener noreferrer">Gammertingen</a><a href="https://www.laucherttal.de/" target="_blank" rel="noopener noreferrer">Laucherttal</a><a href="https://www.schwaebischealb.de/" target="_blank" rel="noopener noreferrer">Schwäbische Alb</a></div></div><div className="mt-10"><ContactDetails lang={lang} /></div>
          </div>
          <div className="ph-map lg:sticky lg:top-28 lg:self-start"><MapEmbed lang={lang} /></div>
        </div>
      </section>
      <BookingBand lang={lang} />
    </PageLayout>
  );
}

export function FaqPage({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <PageLayout lang={lang} page="faq">
      <PageIntro lang={lang} title={c.pages.faq.title} intro={c.pages.faq.intro} crumb={c.nav.faq} img={photo("lounge-13")} facts={[[String(c.faq.items.length), c.introFacts.questions], [String(Object.keys(c.faq.cats).length - 1), c.introFacts.topics]]} />
      <FaqCenter lang={lang} />
      <BookingBand lang={lang} />
    </PageLayout>
  );
}

export function ContactPage({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <PageLayout lang={lang} page="contact">
      <PageIntro lang={lang} title={c.pages.contact.title} intro={c.pages.contact.intro} crumb={c.nav.contact} img={photo("house-01")} facts={[[PROPERTY.checkInFrom, c.introFacts.checkIn], [PROPERTY.checkOutUntil, c.introFacts.checkOut]]} />
      <section className="container-page ph-contact grid gap-6 py-16 sm:py-20 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:gap-8">
        <div className="ph-card"><p className="ph-eyebrow">01 · {c.nav.contact}</p><ContactDetails lang={lang} /></div>
        <div className="ph-map"><MapEmbed lang={lang} /></div>
      </section>
      <section className="container-page pb-20">
        <p className="ph-eyebrow">02</p><h2 className="ph-h2">{c.booking.title}</h2>
        <div className="mt-8"><HouseRules lang={lang} /></div>
        <p className="mt-4 text-sm text-muted-foreground">{c.booking.note}</p>
      </section>
    </PageLayout>
  );
}

/** Closest place from the sourced distance list, as written there (e.g. "250 m"). */
const meters = (v: string) => { const x = /([\d.,]+)\s*(km|m)/.exec(v); const n = Number((x?.[1] ?? "0").replace(",", ".")); return x?.[2] === "km" ? n * 1000 : n; };
function nearest(items: readonly (readonly [string, string])[]): string {
  return items.map(([, v]) => v).toSorted((a, b) => meters(a) - meters(b))[0] ?? "";
}

function Field({ label, value, pending }: { label: string; value: string | null; pending: string }) {
  return (
    <p><span className="font-medium">{label}:</span> {value ?? <span className="rounded bg-sand px-1.5 text-muted-foreground">[{pending}]</span>}</p>
  );
}

export function ImprintPage({ lang }: { lang: Lang }) {
  const c = COPY[lang]; const l = c.legalPage;
  return <PageLayout lang={lang} page="imprint"><PageIntro lang={lang} title={c.footer.imprint} intro={c.legal.pendingNote} crumb={c.footer.imprint} /><section className="editorial-section container-page max-w-3xl space-y-8 leading-relaxed"><div className="space-y-3"><h2 className="text-3xl">{PROPERTY.name}</h2><p>{FULL_ADDRESS}</p><Field label={l.operator} value={OWNER.operatorName} pending={c.legal.pending} /><Field label={l.address} value={OWNER.operatorAddress} pending={c.legal.pending} /></div><div className="space-y-3"><h2 className="text-3xl">{c.nav.contact}</h2><Field label={c.contact.phone} value={OWNER.phone} pending={c.legal.pending} /><Field label={c.contact.email} value={OWNER.email} pending={c.legal.pending} /><Field label={l.vat} value={OWNER.vatId} pending={c.legal.pending} /></div></section></PageLayout>;
}

export function PrivacyPage({ lang }: { lang: Lang }) {
 const c = COPY[lang]; const l = c.legalPage;
 return <PageLayout lang={lang} page="privacy"><PageIntro lang={lang} title={c.footer.privacy} intro={c.legal.pendingNote} crumb={c.footer.privacy} /><section className="editorial-section container-page max-w-3xl space-y-8 leading-relaxed"><div className="space-y-3"><Field label={l.operator} value={OWNER.operatorName} pending={c.legal.pending} /><Field label={l.address} value={OWNER.operatorAddress} pending={c.legal.pending} /><Field label={c.contact.email} value={OWNER.email} pending={c.legal.pending} /><Field label={l.hosting} value={null} pending={c.legal.pending} /></div>{l.sections.map((item,i) => <div key={item.title} className="space-y-3"><h2 className="text-3xl">{i+1}. {item.title}</h2><p className="text-sm leading-[1.9] text-muted-foreground">{item.text}</p></div>)}<p className="text-sm text-muted-foreground">{c.legal.pendingNote}</p><Link to={PATHS.home[lang]} className={btn("outline")}>{c.nav.home}</Link></section></PageLayout>;
}
