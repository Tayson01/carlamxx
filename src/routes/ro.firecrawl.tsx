import { createFileRoute } from "@tanstack/react-router";
import { FirecrawlTools } from "@/components/pages/FirecrawlTools";

export const Route = createFileRoute("/ro/firecrawl")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Instrumente Firecrawl" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: FirecrawlTools,
});
