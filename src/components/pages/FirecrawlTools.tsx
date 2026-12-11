import { useState, type FormEvent } from "react";
import { Loader2, Search, Globe, FileText, Network } from "lucide-react";
import { PageLayout } from "@/components/haus/Layout";
import { rec } from "@/lib/firecrawl-core";

const txt = (v: unknown, def = ""): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : def);
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.map(rec) : []);

type Tab = "scrape" | "crawl" | "extract" | "search";
const TABS: { id: Tab; label: string; icon: typeof Globe; hint: string }[] = [
  { id: "scrape", label: "Scrape URL", icon: Globe, hint: "Citește o pagină și o transformă în text curat (markdown) plus lista de linkuri." },
  { id: "crawl", label: "Crawl website", icon: Network, hint: "Parcurge mai multe pagini ale unui site (max. 50) și le citește pe toate." },
  { id: "extract", label: "Extract content", icon: FileText, hint: "Extrage informații structurate dintr-o pagină, după instrucțiunea ta." },
  { id: "search", label: "Search web", icon: Search, hint: "Caută pe web și, opțional, citește conținutul rezultatelor." },
];
type Resp = { success: boolean; data?: unknown; error?: string };

async function call(action: string, init: RequestInit): Promise<Resp> {
  const res = await fetch(`/api/firecrawl/${action}`, { ...init, headers: { "Content-Type": "application/json" } });
  const j = rec(await res.json().catch(() => null));
  if (typeof j["success"] !== "boolean") return { success: false, error: `Răspuns neașteptat (${res.status}).` };
  const error = txt(j["error"]);
  return error ? { success: j["success"], data: j["data"], error } : { success: j["success"], data: j["data"] };
}

export function FirecrawlTools() {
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
        const start = await call("crawl", { method: "POST", body: JSON.stringify({ url, limit }) });
        const id = start.success ? txt(rec(start.data)["id"]) : "";
        if (!id) throw new Error(start.error ?? "Crawl-ul nu a pornit.");
        for (let i = 0; i < 90; i++) {
          await new Promise((r) => setTimeout(r, 2000));
          const st = await call(`crawl-status?id=${encodeURIComponent(id)}`, { method: "GET" });
          if (!st.success) throw new Error(st.error ?? "Eroare la verificarea crawl-ului.");
          const d = rec(st.data);
          setProgress(`${txt(d["completed"], "0")} / ${txt(d["total"], "?")} pagini`);
          if (d["status"] === "completed") { setResult(st.data); return; }
          if (d["status"] === "failed" || d["status"] === "cancelled") throw new Error("Crawl-ul a eșuat.");
        }
        throw new Error("Crawl-ul durează prea mult; încearcă cu mai puține pagini.");
      }
      const body = tab === "search" ? { query, limit, withContent } : tab === "extract" ? { url, prompt } : { url };
      const r = await call(tab, { method: "POST", body: JSON.stringify(body) });
      if (!r.success) throw new Error(r.error ?? "Cererea a eșuat.");
      setResult(r.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cererea a eșuat.");
    } finally { setBusy(false); setProgress(""); }
  }

  const field = "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-hidden focus:ring-2 focus:ring-ring";
  const current = TABS.find((t) => t.id === tab)!;
  return (
    <PageLayout lang="ro" page="home">
      <section className="mx-auto max-w-5xl px-5 pb-20 pt-32 md:pt-40">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Instrumente · Firecrawl</p>
        <h1 className="mt-3 font-display text-4xl md:text-6xl">Citește <em>orice pagină</em> de pe web</h1>
        <div role="tablist" aria-label="Funcții Firecrawl" className="mt-8 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => { setTab(t.id); setResult(null); setError(""); }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${tab === t.id ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`}>
              <t.icon className="h-4 w-4" aria-hidden /> {t.label}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-6 grid gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm md:p-8">
          <p className="text-sm text-muted-foreground">{current.hint}</p>
          {tab === "search" ? (
            <label className="grid gap-1 text-sm">Termen de căutare<input className={field} value={query} onChange={(e) => setQuery(e.target.value)} required maxLength={500} placeholder="ex. pensiuni Gammertingen" /></label>
          ) : (
            <label className="grid gap-1 text-sm">Adresă URL<input className={field} type="url" value={url} onChange={(e) => setUrl(e.target.value)} required placeholder="https://exemplu.ro" /></label>
          )}
          {tab === "extract" && <label className="grid gap-1 text-sm">Ce să extragă (opțional)<textarea className={field} rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={2000} placeholder="ex. numele, prețurile și datele de contact" /></label>}
          {(tab === "crawl" || tab === "search") && <label className="grid gap-1 text-sm">{tab === "crawl" ? "Număr maxim de pagini" : "Număr de rezultate"}<input className={field} type="number" min={1} max={tab === "crawl" ? 50 : 20} value={limit} onChange={(e) => setLimit(Number(e.target.value))} /></label>}
          {tab === "search" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={withContent} onChange={(e) => setWithContent(e.target.checked)} /> Citește și conținutul rezultatelor</label>}
          <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Se lucrează… {progress}</> : "Pornește"}
          </button>
        </form>
        <div aria-live="polite" className="mt-6">
          {error && <p role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
          {result !== null && <Result tab={tab} data={result} />}
        </div>
      </section>
    </PageLayout>
  );
}

function Result({ tab, data }: { tab: Tab; data: unknown }) {
  const d = rec(data);
  const box = "rounded-2xl border border-border bg-card p-5";
  const pre = "max-h-[28rem] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted p-4 text-xs";
  if (tab === "search") {
    const web = list(d["web"]);
    if (!web.length) return <p className={box}>Niciun rezultat.</p>;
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
      <li key={i} className={box}><p className="font-semibold">{txt(m["title"]) || txt(m["sourceURL"]) || `Pagina ${i + 1}`}</p><p className="text-xs text-muted-foreground">{txt(m["sourceURL"])}</p>
        <details className="mt-2"><summary className="cursor-pointer text-sm">Conținut</summary><pre className={`${pre} mt-2`}>{txt(p["markdown"])}</pre></details></li>); })}</ul>;
  }
  if (tab === "extract") return <div className="grid gap-3">
    {typeof d["summary"] === "string" && <div className={box}><p className="mb-2 font-semibold">Rezumat</p><p className="text-sm">{d["summary"]}</p></div>}
    <div className={box}><p className="mb-2 font-semibold">Date extrase</p><pre className={pre}>{JSON.stringify(d["json"] ?? {}, null, 2)}</pre></div></div>;
  const meta = rec(d["metadata"]);
  return <div className={box}><p className="font-semibold">{txt(meta["title"], "Pagină citită")}</p><pre className={`${pre} mt-3`}>{txt(d["markdown"])}</pre></div>;
}
