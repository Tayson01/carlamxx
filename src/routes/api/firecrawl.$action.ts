import { createFileRoute } from "@tanstack/react-router";
import { handleFirecrawlHttp, serverEnv } from "@/lib/firecrawl-core";

// Same contract as functions/api/firecrawl/[action].ts, so the UI works on Lovable and on Cloudflare Pages.
const handle = ({ request, params }: { request: Request; params: { action: string } }) =>
  handleFirecrawlHttp(request, params.action, { firecrawlKey: serverEnv("FIRECRAWL_API_KEY"), lovableKey: serverEnv("LOVABLE_API_KEY") });

export const Route = createFileRoute("/api/firecrawl/$action")({
  staticData: { sitemap: false },
  server: { handlers: { GET: handle, POST: handle } },
});
