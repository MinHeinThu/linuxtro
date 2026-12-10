import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import remarkGfm from "remark-gfm";

// Production hosting is Cloudflare Pages served at root "/".
// Override via VITE_BASE only when explicitly building for a subpath preview.
export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
  plugins: [
    { enforce: "pre", ...mdx({
        providerImportSource: "@mdx-js/react",
        remarkPlugins: [remarkGfm],
      }) },
    react(),
  ],
});
