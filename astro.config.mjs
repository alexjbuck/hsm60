import { defineConfig, fontProviders } from "astro/config";

// Static output; dynamic bits live in /functions (Cloudflare Pages Functions).
export default defineConfig({
  site: "https://hsm60.example.org",
  // Self-hosted at build time. The generic-only fallback lets Astro emit a metric-matched
  // fallback face, so the swap to the web font doesn't shift the layout.
  fonts: [
    { provider: fontProviders.google(), name: "Oswald", cssVariable: "--display", weights: [500, 600], styles: ["normal"], fallbacks: ["sans-serif"] },
    { provider: fontProviders.google(), name: "Inter", cssVariable: "--body", weights: [400, 500], styles: ["normal"], fallbacks: ["sans-serif"] },
  ],
});
