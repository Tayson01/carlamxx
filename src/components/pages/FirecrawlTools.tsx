import { useState, type FormEvent } from "react";
import { Loader2, Search, Globe, FileText, Network } from "lucide-react";
import { PageLayout } from "@/components/haus/Layout";
import { rec } from "@/lib/firecrawl-core";
import type { Lang } from "@/lib/i18n";

const T = {
  de: {
    hints: { scrape: "Liest eine Seite und wandelt sie in sauberen Text (Markdown) samt Linkliste um.", crawl: "Durchläuft mehrere Seiten einer Website (max. 50) und liest sie alle.", extract: "Extrahiert strukturierte Informationen aus einer Seite nach Ihrer Anweisung.", search: "Durchsucht das Web und liest auf Wunsch auch die Inhalte der Treffer." },
    eyebrow: "Werkzeuge · Firecrawl", h1a: "Jede Webseite ", h1b: "lesen", h1c: "", tabs: "Firecrawl-Funktionen",
    query: "Suchbegriff", queryPh: "z. B. Pension Gammertingen", url: "URL", urlPh: "https://beispiel.de", what: "Was soll extrahiert werden? (optional)", whatPh: "z. B. Namen, Preise und Kontaktdaten",
    maxPages: "Maximale Seitenanzahl", results: "Anzahl der Ergebnisse", withContent: "Auch die Inhalte der Treffer lesen", working: "Wird bearbeitet …", start: "Starten", pages: "Seiten",
    none: "Keine Ergebnisse.", page: "Seite", content: "Inhalt", summary: "Zusammenfassung", data: "Extrahierte Daten", read: "Gelesene Seite",
    unexpected: "Unerwartete Antwort", notStarted: "Der Crawl konnte nicht gestartet werden.", statusErr: "Fehler beim Abrufen des Crawl-Status.", failed: "Der Crawl ist fehlgeschlagen.", tooLong: "Der Crawl dauert zu lange. Bitte versuchen Sie es mit weniger Seiten.", reqFailed: "Die Anfrage ist fehlgeschlagen.",
    codes: { invalid_url: "Ungültige URL.", invalid_id: "Ungültige Crawl-ID.", invalid_query: "Bitte geben Sie einen Suchbegriff ein (max. 500 Zeichen).", unknown_action: "Unbekannte Aktion.", not_configured: "Der Firecrawl-Schlüssel ist auf dem Server nicht eingerichtet.", unreachable: "Firecrawl ist nicht erreichbar.", bad_key: "Der Firecrawl-Schlüssel ist ungültig.", no_credits: "Nicht genügend Firecrawl-Guthaben.", rate_limited: "Zu viele Anfragen. Bitte versuchen Sie es in einigen Sekunden erneut.", bad_request: "Ungültige Anfrage." } as Record<string, string>,
  },
  en: {
    hints: { scrape: "Reads a page and turns it into clean text (Markdown) plus a list of links.", crawl: "Visits several pages of a website (max. 50) and reads them all.", extract: "Extracts structured information from a page, following your instructions.", search: "Searches the web and, optionally, reads the content of the results." },
    eyebrow: "Tools · Firecrawl", h1a: "Read ", h1b: "any page", h1c: " on the web", tabs: "Firecrawl functions",
    query: "Search term", queryPh: "e.g. guesthouse Gammertingen", url: "URL", urlPh: "https://example.com", what: "What should be extracted? (optional)", whatPh: "e.g. names, prices and contact details",
    maxPages: "Maximum number of pages", results: "Number of results", withContent: "Also read the content of the results", working: "Working …", start: "Start", pages: "pages",
    none: "No results.", page: "Page", content: "Content", summary: "Summary", data: "Extracted data", read: "Page read",
    unexpected: "Unexpected response", notStarted: "The crawl could not be started.", statusErr: "Could not check the crawl status.", failed: "The crawl failed.", tooLong: "The crawl is taking too long. Please try again with fewer pages.", reqFailed: "The request failed.",
    codes: { invalid_url: "Invalid URL.", invalid_id: "Invalid crawl ID.", invalid_query: "Please enter a search term (max. 500 characters).", unknown_action: "Unknown action.", not_configured: "The Firecrawl key is not configured on the server.", unreachable: "Firecrawl could not be reached.", bad_key: "The Firecrawl key is invalid.", no_credits: "Not enough Firecrawl credits.", rate_limited: "Too many requests. Please try again in a few seconds.", bad_request: "Invalid request." } as Record<string, string>,
  },
} satisfies Record<Lang, unknown>;
type Tx = (typeof T)["de"];

const txt = (v: unknown, def = ""): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : def);
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.map(rec) : []);

type Tab = "scrape" | "crawl" | "extract" | "search";
const TABS: { id: Tab; label: string; icon: typeof Globe }[] = [
  { id: "scrape", label: "Scrape URL", icon: Globe },
  { id: "crawl", label: "Crawl website", icon: Network },
  { id: "extract", label: "Extract content", icon: FileText },
  { id: "search", label: "Search web", icon: Search },
];
type Resp = { success: boolean; data?: unknown; error?: string };

async function call(t: Tx, action: string, init: RequestInit): Promise<Resp> {
  const res = await fetch(`/api/firecrawl/${action}`, { ...init, headers: { "Content-Type": "application/json" } });
  const j = rec(await res.json().catch(() => null));
  if (typeof j["success"] !== "boolean") return { success: false, error: `${t.unexpected} (${res.status}).` };
  const error = t.codes[txt(j["code"])] ?? txt(j["error"]);
  return error ? { success: j["success"], data: j["data"], error } : { success: j["success"], data: j["data"] };
}

export function FirecrawlTools({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [tab, setTab] = useState<Tab>("scrape");
  const [url, setUrl] = useState("");
  const [query, setQuery] = useState("");
  const [prompt, setPrompt] = useState("");
  const [limit, setLimit] = useState(5);
  const [withContent, setWithContent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<unknown>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setResult(null); setProgress("");
    try {
      if (tab === "crawl") {
        const start = await call(t, "crawl", { method: "POST", body: JSON.stringify({ url, limit }) });
        const id = start.success ? txt(rec(start.data)["id"]) : "";
        if (!id) throw new Error(start.error ?? t.notStarted);
        for (let i = 0; i < 90; i++) {
          await new Promise((r) => setTimeout(r, 2000));
          const st = await call(t, `crawl-status?id=${encodeURIComponent(id)}`, { method: "GET" });
          if (!st.success) throw new Error(st.error ?? t.statusErr);
          const d = rec(st.data);
          setProgress(`${txt(d["completed"], "0")} / ${txt(d["total"], "?")} ${t.pages}`);
          if (d["status"] === "completed") { setResult(st.data); return; }
          if (d["status"] === "failed" || d["status"] === "cancelled") throw new Error(t.failed);
        }
        throw new Error(t.tooLong);
      }
      const body = tab === "search" ? { query, limit, withContent } : tab === "extract" ? { url, prompt } : { url };
      const r = await call(t, tab, { method: "POST", body: JSON.stringify(body) });
      if (!r.success) throw new Error(r.error ?? t.reqFailed);
      setResult(r.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.reqFailed);
    } finally { setBusy(false); setProgress(""); }
  }

  const field = "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-hidden focus:ring-2 focus:ring-ring";
  return (
    <PageLayout lang={lang} page="home">
      <section className="mx-auto max-w-5xl px-5 pb-20 pt-32 md:pt-40">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t.eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl md:text-6xl">{t.h1a}<em>{t.h1b}</em>{t.h1c}</h1>
        <div role="tablist" aria-label={t.tabs} className="mt-8 flex flex-wrap gap-2">
          {TABS.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} onClick={() => { setTab(x.id); setResult(null); setError(""); }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${tab === x.id ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`}>
              <x.icon className="h-4 w-4" aria-hidden /> {x.label}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-6 grid gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm md:p-8">
          <p className="text-sm text-muted-foreground">{t.hints[tab]}</p>
          {tab === "search" ? (
            <label className="grid gap-1 text-sm">{t.query}<input className={field} value={query} onChange={(e) => setQuery(e.target.value)} required maxLength={500} placeholder={t.queryPh} /></label>
          ) : (
            <label className="grid gap-1 text-sm">{t.url}<input className={field} type="url" value={url} onChange={(e) => setUrl(e.target.value)} required placeholder={t.urlPh} /></label>
          )}
          {tab === "extract" && <label className="grid gap-1 text-sm">{t.what}<textarea className={field} rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={2000} placeholder={t.whatPh} /></label>}
          {(tab === "crawl" || tab === "search") && <label className="grid gap-1 text-sm">{tab === "crawl" ? t.maxPages : t.results}<input className={field} type="number" min={1} max={tab === "crawl" ? 50 : 20} value={limit} onChange={(e) => setLimit(Number(e.target.value))} /></label>}
          {tab === "search" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={withContent} onChange={(e) => setWithContent(e.target.checked)} /> {t.withContent}</label>}
          <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {t.working} {progress}</> : t.start}
          </button>
        </form>
        <div aria-live="polite" className="mt-6">
          {error && <p role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
          {result !== null && <Result t={t} tab={tab} data={result} />}
        </div>
      </section>
    </PageLayout>
  );
}

function Result({ t, tab, data }: { t: Tx; tab: Tab; data: unknown }) {
  const d = rec(data);
  const box = "rounded-2xl border border-border bg-card p-5";
  const pre = "max-h-[28rem] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted p-4 text-xs";
  if (tab === "search") {
    const web = list(d["web"]);
    if (!web.length) return <p className={box}>{t.none}</p>;
    return <ul className="grid gap-3">{web.map((w, i) => (
      <li key={i} className={box}>
        <a href={txt(w["url"])} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{txt(w["title"]) || txt(w["url"])}</a>
        <p className="mt-1 text-sm text-muted-foreground">{txt(w["description"])}</p>
        {typeof w["markdown"] === "string" && <pre className={`${pre} mt-3`}>{w["markdown"]}</pre>}
      </li>))}</ul>;
  }
  if (tab === "crawl") {
    const pages = list(d["pages"]);
    return <ul className="grid gap-3">{pages.map((p, i) => { const m = rec(p["metadata"]); return (
      <li key={i} className={box}><p className="font-semibold">{txt(m["title"]) || txt(m["sourceURL"]) || `${t.page} ${i + 1}`}</p><p className="text-xs text-muted-foreground">{txt(m["sourceURL"])}</p>
        <details className="mt-2"><summary className="cursor-pointer text-sm">{t.content}</summary><pre className={`${pre} mt-2`}>{txt(p["markdown"])}</pre></details></li>); })}</ul>;
  }
  if (tab === "extract") return <div className="grid gap-3">
    {typeof d["summary"] === "string" && <div className={box}><p className="mb-2 font-semibold">{t.summary}</p><p className="text-sm">{d["summary"]}</p></div>}
    <div className={box}><p className="mb-2 font-semibold">{t.data}</p><pre className={pre}>{JSON.stringify(d["json"] ?? {}, null, 2)}</pre></div></div>;
  const meta = rec(d["metadata"]);
  return <div className={box}><p className="font-semibold">{txt(meta["title"], t.read)}</p><pre className={`${pre} mt-3`}>{txt(d["markdown"])}</pre></div>;
}
