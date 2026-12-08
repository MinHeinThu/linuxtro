import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";

// GitHub Actions (GitHub Pages) serves under /linuxtro/; Cloudflare Workers/Pages & root hosts serve under /
export default defineConfig({
  base:
    process.env.VITE_BASE ??
    (process.env.GITHUB_ACTIONS ? "/linuxtro/" : "/"),
  plugins: [
    { enforce: "pre", ...mdx({ providerImportSource: "@mdx-js/react" }) },
    react(),
  ],
});
