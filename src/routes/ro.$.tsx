import { createFileRoute, redirect } from "@tanstack/react-router";

// The former Romanian pages no longer exist; send old links to the German homepage.
export const Route = createFileRoute("/ro/$")({
  staticData: { sitemap: false },
  beforeLoad: () => { throw redirect({ to: "/", statusCode: 301 }); },
});
