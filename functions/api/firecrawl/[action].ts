// Cloudflare Pages Function: /api/firecrawl/:action (scrape, crawl, crawl-status, extract, search).
// FIRECRAWL_API_KEY comes from Cloudflare Pages → Settings → Variables and Secrets; never commit it.
import { handleFirecrawlHttp } from "../../../src/lib/firecrawl-core";

type Env = { FIRECRAWL_API_KEY?: string; LOVABLE_API_KEY?: string };
type Ctx = { request: Request; env: Env; params: { action?: string | string[] } };

export const onRequest = async ({ request, env, params }: Ctx): Promise<Response> => {
  const action = Array.isArray(params.action) ? params.action[0] ?? "" : params.action ?? "";
  return handleFirecrawlHttp(request, action, { firecrawlKey: env.FIRECRAWL_API_KEY, lovableKey: env.LOVABLE_API_KEY });
};
