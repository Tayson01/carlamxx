/**
 * Firecrawl v2 client shared by the TanStack server route (Lovable preview/publish)
 * and the Cloudflare Pages Function in /functions/api/firecrawl. Uses only fetch,
 * so it runs on the Cloudflare Workers runtime. Never import this from browser code.
 */
export type FirecrawlAction = "scrape" | "crawl" | "crawl-status" | "extract" | "search";
export const FIRECRAWL_ACTIONS: FirecrawlAction[] = ["scrape", "crawl", "crawl-status", "extract", "search"];
export type FirecrawlKeys = { firecrawlKey?: string | undefined; lovableKey?: string | undefined };
export type FirecrawlResult = { status: number; body: { success: boolean; data?: unknown; error?: string; code?: string } };

/** fc-… keys go straight to Firecrawl; lovc_… connection keys go through the Lovable connector gateway. */
export function firecrawlTarget(keys: FirecrawlKeys): { base: string; headers: Record<string, string> } | null {
  const fk = keys.firecrawlKey;
  if (!fk) return null;
  if (fk.startsWith("lovc_")) {
    if (!keys.lovableKey) return null;
    return { base: "https://connector-gateway.lovable.dev/firecrawl/v2", headers: { "Content-Type": "application/json", Authorization: `Bearer ${keys.lovableKey}`, "X-Connection-Api-Key": fk } };
  }
  return { base: "https://api.firecrawl.dev/v2", headers: { "Content-Type": "application/json", Authorization: `Bearer ${fk}` } };
}

export function rec(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? Object.fromEntries(Object.entries(v)) : {};
}
function httpUrl(v: unknown): string | null {
  if (typeof v !== "string" || v.length > 2048) return null;
  try { const u = new URL(v.trim()); return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null; } catch { return null; }
}
function int(v: unknown, def: number, min: number, max: number): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
}
const bad = (code: string, error: string): FirecrawlResult => ({ status: 400, body: { success: false, code, error } });

/** Validates the input for one action and returns the Firecrawl request, or an error. */
export function buildRequest(action: string, input: unknown): { method: "GET" | "POST"; path: string; body?: unknown } | FirecrawlResult {
  const i = rec(input);
  switch (action) {
    case "scrape": {
      const url = httpUrl(i["url"]); if (!url) return bad("invalid_url", "Invalid URL.");
      return { method: "POST", path: "/scrape", body: { url, formats: ["markdown", "links"], onlyMainContent: i["onlyMainContent"] !== false } };
    }
    case "extract": {
      const url = httpUrl(i["url"]); if (!url) return bad("invalid_url", "Invalid URL.");
      const prompt = typeof i["prompt"] === "string" && i["prompt"].trim() ? i["prompt"].trim().slice(0, 2000) : "Extract the main content: title, summary, key facts, contact details and prices if present.";
      return { method: "POST", path: "/scrape", body: { url, formats: [{ type: "json", prompt }, "summary"], onlyMainContent: true } };
    }
    case "crawl": {
      const url = httpUrl(i["url"]); if (!url) return bad("invalid_url", "Invalid URL.");
      return { method: "POST", path: "/crawl", body: { url, limit: int(i["limit"], 10, 1, 50), scrapeOptions: { formats: ["markdown"], onlyMainContent: true } } };
    }
    case "crawl-status": {
      const id = typeof i["id"] === "string" ? i["id"] : "";
      if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) return bad("invalid_id", "Invalid crawl ID.");
      return { method: "GET", path: `/crawl/${id}` };
    }
    case "search": {
      const q = typeof i["query"] === "string" ? i["query"].trim() : "";
      if (!q || q.length > 500) return bad("invalid_query", "Enter a search term (max. 500 characters).");
      return { method: "POST", path: "/search", body: { query: q, limit: int(i["limit"], 5, 1, 20), scrapeOptions: i["withContent"] ? { formats: ["markdown"], onlyMainContent: true } : undefined } };
    }
    default: return { status: 404, body: { success: false, code: "unknown_action", error: "Unknown action." } };
  }
}

/** Runs one action against Firecrawl and returns a JSON-safe result with a matching HTTP status. */
export async function runFirecrawl(action: string, input: unknown, keys: FirecrawlKeys): Promise<FirecrawlResult> {
  const req = buildRequest(action, input);
  if ("status" in req) return req;
  const target = firecrawlTarget(keys);
  if (!target) return { status: 503, body: { success: false, code: "not_configured", error: "FIRECRAWL_API_KEY is not configured on the server." } };
  let res: Response;
  try {
    res = await fetch(target.base + req.path, { method: req.method, headers: target.headers, ...(req.body === undefined ? {} : { body: JSON.stringify(req.body) }) });
  } catch (e) {
    console.error("Firecrawl network error", e);
    return { status: 502, body: { success: false, code: "unreachable", error: "Firecrawl could not be reached." } };
  }
  const text = await res.text();
  let json: unknown = null;
  try { json = JSON.parse(text); } catch { /* non-JSON error page */ }
  if (!res.ok) {
    console.error(`Firecrawl ${action} failed [${res.status}]: ${text.slice(0, 500)}`);
    const msg = typeof rec(json)["error"] === "string" ? String(rec(json)["error"]) : `Firecrawl responded with ${res.status}.`;
    const friendly = res.status === 401 ? "The Firecrawl key is invalid." : res.status === 402 ? "Not enough Firecrawl credits." : res.status === 429 ? "Too many requests, please try again in a few seconds." : msg;
    const code = res.status === 401 ? "bad_key" : res.status === 402 ? "no_credits" : res.status === 429 ? "rate_limited" : "upstream";
    return { status: res.status >= 500 ? 502 : res.status, body: { success: false, code, error: friendly } };
  }
  const j = rec(json);
  // crawl start returns { id }, crawl status returns { status, completed, total, data }
  if (action === "crawl") return { status: 200, body: { success: true, data: { id: j["id"] } } };
  if (action === "crawl-status") return { status: 200, body: { success: true, data: { status: j["status"], completed: j["completed"], total: j["total"], pages: Array.isArray(j["data"]) ? j["data"] : [] } } };
  return { status: 200, body: { success: true, data: j["data"] } };
}

/** Shared HTTP handler: GET for crawl-status (?id=), POST JSON for everything else. */
export async function handleFirecrawlHttp(request: Request, action: string, keys: FirecrawlKeys): Promise<Response> {
  let input: unknown = {};
  if (request.method === "GET") input = Object.fromEntries(new URL(request.url).searchParams);
  else if (request.method === "POST") { try { input = await request.json(); } catch { input = null; } if (input === null) return json({ success: false, code: "bad_request", error: "Invalid JSON body." }, 400); }
  else return json({ success: false, code: "bad_request", error: "Method not allowed." }, 405);
  if (request.method === "GET" && action !== "crawl-status") return json({ success: false, code: "bad_request", error: "Use POST." }, 405);
  const r = await runFirecrawl(action, input, keys);
  return json(r.body, r.status);
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

/** Reads a server secret: the Cloudflare Worker binding (globalThis.__env__) first, then process.env. */
export function serverEnv(name: string): string | undefined {
  const bound = Reflect.get(globalThis, "__env__");
  const v: unknown = typeof bound === "object" && bound !== null ? Reflect.get(bound, name) : undefined;
  if (typeof v === "string" && v) return v;
  return typeof process !== "undefined" ? process.env[name] : undefined;
}
