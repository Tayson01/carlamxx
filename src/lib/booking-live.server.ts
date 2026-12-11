import { BOOKING_HOTEL_URL } from "./site";
import { parseRoomTable } from "./booking-parse";
import { firecrawlTarget, serverEnv } from "./firecrawl-core";

/** No prices on purpose: they change constantly, so Booking.com stays the only place showing them. */
export type LiveOption = { policy: string; cancellation: string; payment: string; meals: string };
export type LiveRoom = { name: string; maxAdults: number; sizeM2: number; beds: string; facilities: string[]; roomsLeft: number; notice: string; options: LiveOption[] };
export type LiveRooms = { rooms: LiveRoom[]; available: boolean; fetchedAt: string | null; error: string | null };
export type LiveQuery = { checkin: string; checkout: string; adults: number; rooms: number; lang: string; fresh?: boolean | undefined };

const cache = new Map<string, { at: number; v: LiveRooms }>();
const TTL = 30 * 60 * 1000; // quick reads may reuse this; a fresh read always goes to Booking.com

const STR = { type: "string" };
const SCHEMA = { type: "object", properties: { available: { type: "boolean" }, rooms: { type: "array", items: { type: "object", properties: { name: STR, maxAdults: { type: "number" }, sizeM2: { type: "number" }, beds: STR, facilities: { type: "array", items: STR }, roomsLeft: { type: "number" }, notice: STR, options: { type: "array", items: { type: "object", properties: { policy: STR, cancellation: STR, payment: STR, meals: STR } } } } } } } };

/** Reads the live Booking.com room table for the dates via Firecrawl (gateway). Cached 10 min per query. */
export async function fetchLiveRooms(q: LiveQuery): Promise<LiveRooms> {
  const key = JSON.stringify({ ...q, fresh: undefined });
  const hit = cache.get(key);
  if (!q.fresh && hit && Date.now() - hit.at < TTL) return hit.v;
  const lk = serverEnv("LOVABLE_API_KEY"), fk = serverEnv("FIRECRAWL_API_KEY");
  const target = firecrawlTarget({ firecrawlKey: fk, lovableKey: lk });
  if (!target) return { rooms: [], available: false, fetchedAt: null, error: "not_configured" };
  const lang = q.lang === "de" ? "de" : q.lang === "ro" ? "ro" : "en-gb";
  const page = BOOKING_HOTEL_URL.replace(/\.html$/, `.${lang}.html`);
  const url = `${page}?${new URLSearchParams({ checkin: q.checkin, checkout: q.checkout, group_adults: String(q.adults), group_children: "0", no_rooms: String(q.rooms), selected_currency: "EUR" })}`;
  const headers = target.headers;
  const GW = `${target.base}/scrape`; // direct fc- key or Lovable gateway, picked by firecrawlTarget
  // Fast path: plain markdown + own parser (~1-9 s). Quick reads accept a page Firecrawl read in the last 10 min.
  const md = await fetch(GW, { method: "POST", headers, body: JSON.stringify({ url, formats: ["markdown"], onlyMainContent: false, maxAge: q.fresh ? 0 : 600000, location: { country: "DE", languages: [lang] } }) });
  if (md.ok) {
    const j: unknown = await md.json();
    const rooms = parseRoomTable(str(pick(pick(j, "data"), "markdown")));
    if (rooms.length) { const v: LiveRooms = { rooms, available: true, fetchedAt: new Date().toISOString(), error: null }; cache.set(key, { at: Date.now(), v }); return v; }
  } else console.error("Live rooms markdown failed", md.status, await md.text());
  // Slow fallback: LLM extraction
  const r = await fetch(GW, {
    method: "POST",
    headers,
    body: JSON.stringify({ url, waitFor: 0, location: { country: "DE", languages: [lang] }, formats: [{ type: "json", schema: SCHEMA, prompt: "List every room type row in the availability table for these dates, exactly as shown, in page language, in table order. For each: name; max adults (number of person icons); room size in m2 as number (0 if not shown); bed description; facility badges; roomsLeft = the number in the scarcity text like 'Only 2 left' / 'Au mai rămas 2' / 'Nur noch 2' (0 if no such text); notice = any highlighted hint such as how many units to select for the group (empty if none); and every rate option (policy name e.g. Economic/Flexible, cancellation text, payment text e.g. pay online, meals text e.g. breakfast included, empty when absent). Do not include prices. If the property shows no availability, set available false and rooms empty." }] }),
  });
  if (!r.ok) { console.error("Live rooms failed", r.status, await r.text()); return { rooms: [], available: false, fetchedAt: null, error: "unavailable" }; }
  const j: unknown = await r.json();
  const rooms: LiveRoom[] = arr(pick(pick(pick(j, "data"), "json"), "rooms")).filter((x) => str(pick(x, "name"))).map((x) => ({ name: str(pick(x, "name")), maxAdults: Number(pick(x, "maxAdults")) || 0, sizeM2: Number(pick(x, "sizeM2")) || 0, beds: str(pick(x, "beds")), facilities: arr(pick(x, "facilities")).map(str), roomsLeft: Math.max(0, Math.round(Number(pick(x, "roomsLeft")) || 0)), notice: str(pick(x, "notice")), options: arr(pick(x, "options")).filter((o) => str(pick(o, "policy"))).map((o) => ({ policy: str(pick(o, "policy")), cancellation: str(pick(o, "cancellation")), payment: str(pick(o, "payment")), meals: str(pick(o, "meals")) })) }));
  const v: LiveRooms = { rooms, available: rooms.length > 0, fetchedAt: new Date().toISOString(), error: null };
  if (rooms.length) cache.set(key, { at: Date.now(), v }); // never cache an empty read: may be a transient extraction miss
  return v;
}

function pick(v: unknown, k: string): unknown {
  return typeof v === "object" && v !== null && k in v ? Reflect.get(v, k) : undefined;
}
function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}
function str(v: unknown): string {
  return typeof v === "string" ? v : typeof v === "number" ? String(v) : "";
}
