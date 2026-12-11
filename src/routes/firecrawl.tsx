import { createFileRoute } from "@tanstack/react-router";
import { FirecrawlTools } from "@/components/pages/FirecrawlTools";

export const Route = createFileRoute("/firecrawl")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Web-Werkzeuge · Firecrawl" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => <FirecrawlTools lang="de" />,
});
