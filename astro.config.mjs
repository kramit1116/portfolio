import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://kramit1116.me",
  integrations: [sitemap()],
  build: { inlineStylesheets: "auto" },
});
