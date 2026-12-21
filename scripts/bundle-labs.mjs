#!/usr/bin/env node
/**
 * Bundles MinHeinThu/linuxtro-labs/web into dist/labs/ during `npm run build`,
 * so Cloudflare Pages / Workers Builds automatically serves:
 *   - https://linuxtro.pages.dev/       (Reference Books)
 *   - https://linuxtro.pages.dev/labs/  (Real-VM Infrastructure Engineering Missions)
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST_LABS = path.join(ROOT, "dist", "labs");
const SIBLING_LABS = path.resolve(ROOT, "..", "linuxtro-labs");
const TEMP_CLONE = path.join(ROOT, ".labs-repo");
const LABS_REPO_URL = "https://github.com/MinHeinThu/linuxtro-labs.git";

function run(cmd, cwd, extraEnv = {}) {
  execSync(cmd, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
}

let labsRoot = null;
let cloned = false;

try {
  if (fs.existsSync(path.join(SIBLING_LABS, "web", "package.json"))) {
    labsRoot = SIBLING_LABS;
    console.log(`[bundle-labs] Using local sibling repo: ${labsRoot}`);
  } else {
    fs.rmSync(TEMP_CLONE, { recursive: true, force: true });
    console.log(`[bundle-labs] Cloning ${LABS_REPO_URL}...`);
    run(`git clone --depth 1 --branch main ${LABS_REPO_URL} "${TEMP_CLONE}"`, ROOT);
    labsRoot = TEMP_CLONE;
    cloned = true;
  }

  const webDir = path.join(labsRoot, "web");
  if (!fs.existsSync(path.join(webDir, "node_modules"))) {
    run("npm ci", webDir);
  }
  run("npm run build", webDir, { VITE_BASE: "/labs/" });

  const builtDist = path.join(webDir, "dist");
  if (!fs.existsSync(path.join(builtDist, "index.html"))) {
    throw new Error(`Expected built file missing: ${path.join(builtDist, "index.html")}`);
  }

  fs.rmSync(DIST_LABS, { recursive: true, force: true });
  fs.cpSync(builtDist, DIST_LABS, { recursive: true });
  console.log(`[bundle-labs] Bundled linuxtro-labs viewer into ${path.relative(ROOT, DIST_LABS)}/`);
} catch (err) {
  const isCI = Boolean(process.env.CI || process.env.CF_PAGES || process.env.WORKERS_CI);
  if (isCI) {
    console.error("[bundle-labs] Failed in CI/Cloudflare build:", err);
    process.exit(1);
  }
  console.warn("[bundle-labs] Skipping /labs/ bundle in offline local build:", err?.message ?? err);
} finally {
  if (cloned) {
    fs.rmSync(TEMP_CLONE, { recursive: true, force: true });
  }
}
