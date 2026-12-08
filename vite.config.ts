import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";

// Cloudflare Pages sets CF_PAGES=1 (serves at /); GitHub Pages serves at /linuxtro/
export default defineConfig({
  base: process.env.CF_PAGES ? "/" : (process.env.VITE_BASE ?? "/linuxtro/"),
  plugins: [
    { enforce: "pre", ...mdx({ providerImportSource: "@mdx-js/react" }) },
    react(),
  ],
});
