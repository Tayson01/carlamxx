import { Link } from "@tanstack/react-router";
import { COPY } from "@/lib/content";
import { PATHS, type Lang } from "@/lib/i18n";
import { IMG } from "@/lib/images";
import { GALLERY, photo } from "@/lib/gallery";
import { OWNER, PROPERTY, FULL_ADDRESS } from "@/lib/site";
import { PageIntro, PageLayout } from "@/components/haus/Layout";
import { Amenities, BookingBand, ContactDetails, HouseRules, MapEmbed } from "@/components/haus/blocks";
import { FaqCenter } from "@/components/pages/FaqCenter";
import { ArrowRight, Bath } from "lucide-react";
import { BookingLink, btn, Photo } from "@/components/haus/ui";

const ROOM_SHOTS = ["rooms-06", "rooms-14", "rooms-19", "rooms-01", "rooms-10", "rooms-23"];
const Words = ({ text }: { text: string }) => <>{text.split(" ").map((w, i) => <span key={i} className="rx-w" style={{ "--w": i }}>{w} </span>)}</>;

export function RoomsPage({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const p = c.pages.rooms;
  const chapters = [["zimmer", c.nav.rooms], ["ausstattung", c.boutique.amenities], ["buchen", c.booking.title]] as const;
  return (
    <PageLayout lang={lang} page="rooms">
      <PageIntro lang={lang} title={p.title} intro={p.intro} crumb={c.nav.rooms} img={photo("rooms-05")} facts={[[String(PROPERTY.rooms), c.introFacts.rooms], [String(GALLERY.filter((g) => g.cat === "rooms").length), c.introFacts.photos], [PROPERTY.checkInFrom, c.introFacts.checkIn]]} />
      <nav aria-label={c.nav.menu} className="rx-chapters container-page">
        {chapters.map(([id, label], i) => <a key={id} href={`#${id}`}><span>{String(i + 1).padStart(2, "0")}</span>{label}</a>)}
      </nav>
      <section id="zimmer" className="rx-stage editorial-section container-page scroll-mt-28">
        <div className="rx-head">
          <div><p className="ph-eyebrow">01 · {c.nav.rooms}</p><h2 className="ph-h2"><Words text={p.roomsTitle} /></h2></div>
          <p className="rx-lead">{p.roomsText}</p>
        </div>
        <ul className="rx-types">
          {c.avail.roomTypes.map((r, i) => (
            <li key={r.name} className="rx-type" style={{ "--w": i }}>
              <div className="rx-type-photo"><Photo img={photo(i === 0 ? "rooms-06" : "rooms-14")} alt={r.name} sizes="(min-width:1024px) 40vw, 100vw" /><span className="ph-tag">{r.occ}</span></div>
              <div className="rx-type-body">
                <span className="rx-type-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{r.name}</h3>
                <ul className="rx-facts">{r.facts.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
            </li>
          ))}
        </ul>
        <div className="rx-strip" aria-hidden>
          {ROOM_SHOTS.map((id, i) => <div key={id} className="rx-shot" style={{ "--w": i }}><Photo img={photo(id)} alt="" sizes="(min-width:1024px) 16vw, 40vw" /></div>)}
        </div>
        <div className="rx-note">
          <Bath className="size-5 shrink-0" aria-hidden /><p>{c.boutique.bathNote}</p>
          <div className="rx-note-cta"><BookingLink lang={lang}>{c.cta.availability}</BookingLink><Link to={PATHS.gallery[lang]} search={{ k: "rooms" }} className="editorial-link">{c.nav.gallery}<ArrowRight className="size-4" /></Link></div>
        </div>
      </section>
      <section id="ausstattung" className="rx-stage editorial-section ph-band scroll-mt-28">
        <div className="container-page">
          <div className="rx-head">
            <div><p className="ph-eyebrow">02 · {c.boutique.amenities}</p><h2 className="ph-h2"><Words text={c.amenities.title} /></h2></div>
            <p className="rx-lead">{p.sharedText}</p>
          </div>
          <div className="rx-shared">
            <div className="ph-frame aspect-[4/5] rx-shared-a"><span className="ph-tag">{c.rooms.images[2]!.caption}</span><Photo img={IMG.kitchen} alt={c.rooms.images[2]!.alt} sizes="(min-width:1024px) 30vw, 50vw" /></div>
            <div className="ph-frame aspect-[4/5] rx-shared-b"><span className="ph-tag">{c.rooms.images[1]!.caption}</span><Photo img={IMG.living} alt={c.rooms.images[1]!.alt} sizes="(min-width:1024px) 30vw, 50vw" /></div>
            <div className="rx-ideal"><h3 className="eyebrow">{p.ideal}</h3><ul className="ph-ideal mt-4">{p.idealItems.map((i, n) => <li key={i}><span>{String(n + 1).padStart(2, "0")}</span>{i}</li>)}</ul></div>
          </div>
          <div className="mt-14"><Amenities lang={lang} /></div>
        </div>
      </section>
      <div id="buchen" className="scroll-mt-28"><BookingBand lang={lang} /></div>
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
