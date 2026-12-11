import { createFileRoute } from "@tanstack/react-router";
import { FirecrawlTools } from "@/components/pages/FirecrawlTools";

export const Route = createFileRoute("/en/firecrawl")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Web tools · Firecrawl" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => <FirecrawlTools lang="en" />,
});
