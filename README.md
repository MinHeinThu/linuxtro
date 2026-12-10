# Linuxtro — Interactive Linux, DevOps, Cloud, SRE & Go Study Platform

Static interactive study platform built for deep, hands-on engineering mastery in **Burmese (Noto Sans Myanmar Unicode)** with **English technical terminology** and **English Blind Mock Exams**.

- **Owner & Repo:** Kio (`MinHeinThu/linuxtro`)
- **Production Host:** Cloudflare Pages (`https://linuxtro.pages.dev/` — static only, `base: "/"`, `public/_headers` security headers, no backend)
- **Lab Target Distro:** **Rocky Linux 9/10** (RHEL family — `dnf`, `systemd`, loop devices, SELinux, `firewalld`, `podman`)
- **Local Reference Sources (Gitignored, never committed):**
  - `dokumen 1.pdf` — *How Linux Works* (3rd Edition, Brian Ward)
  - `Go လေ့လာရန် စာအုပ် — အခြေခံမှ Backend အထိ.md` — Go 1.24 Core Book (Chapters 1–18; Chapter 19 Clean Code is supplementary)

---

## Single Source of Truth — Tech Stack & Architecture

The current runtime/build/design implementation is aligned with [package.json](./package.json), [preview.html](./preview.html), and [src/styles/tokens.css](./src/styles/tokens.css). The **target book-first architecture, chapter map, depth floors, and migration plan** are defined in [AGENTS.md](./AGENTS.md) (v4); the curriculum overview below describes the current implementation until each course is migrated. Current stack:

- **Runtime & Build:** Node `>=22` (`.nvmrc` = `22`), Vite 6, React 19, TypeScript (strict), MDX (`@mdx-js/rollup`, `@mdx-js/react`), `react-router-dom` (`HashRouter`)
- **2D Visualizations & Animations:** Custom Designed-to-Scale `DiagramStage` (architectural block SVGs + `StepPlayer` keyboard/reduced-motion playback). **No `framer-motion` dependency.**
- **3D Visualizations:** `three` + `@react-three/fiber` + `@react-three/drei` (lazy-loaded with 2D fallback and mobile auto-downgrade)
- **State & Progress:** `zustand` persisted in `localStorage` with Zod-validated JSON export/import and **course-isolated** concept/quiz tracking (`src/courses/concepts.ts`)
- **Design System ([preview.html](./preview.html) & `src/styles/tokens.css`):** Flat Systems Monograph palette (Light `#faf8f4` / Dark `#111214`), zero box-shadow on page UI, collapsible left sidebar (auto-hides horizontal course links into the sidebar at `<=1080px`), `prefers-reduced-motion` support
- **Testing & Validation:** `vitest` + `@testing-library/react` + `tsx` (`scripts/check-coverage.ts`, `scripts/validate-content.ts`)

---

## Curriculum Overview (current implementation · target map in [AGENTS.md](./AGENTS.md) §3)

1. **01. Linux** (`ch00`–`ch17`, 417 concepts, 139 labs, 348 quizzes, 3 Mock Exams)
2. **02. Git** (`gitCourse.tsx` + 1 Mock Exam)
3. **03. Docker & Podman** (`dockerCourse.tsx` + 1 Mock Exam)
4. **04. CI/CD & Supply-Chain Security** (`cicdCourse.tsx` + 1 Mock Exam)
5. **05. AWS Cloud Architecture & Security** (`awsCourse.tsx` + 1 Mock Exam)
6. **06. Infrastructure as Code (Terraform)** (`iacCourse.tsx` + 1 Mock Exam)
7. **07. Kubernetes & GitOps** (`k8sCourse.tsx` + 1 Mock Exam)
8. **08. SRE & Observability** (`sreCourse.tsx` + 1 Mock Exam)
9. **09. Go** (Core Chapters 1–18 from Go 1.24 book + Supplementary Chapter 19 Clean Code & Refactoring Lab + 1 Mock Exam)
10. **10. Capstone** (Milestones C1–C6 + 1 Cold-Fix Mock Exam)

> **Migration note:** the list above is the current track-based implementation. AGENTS.md v4 replaces tracks with book chapters (Pro Git 10, Container Security 16, Continuous Delivery Pipelines 20, SAA-C03 16, Terraform 10, Kubernetes 16, Becoming SRE 18, Go 19 + orientation), adds Beginner/Intermediate/Advanced level bands, and requires 3 performance-based exams per course. Do not add new track modules; migrate one course at a time per AGENTS.md §9.

---

## Development & Verification Workflow

```bash
# Requires Node 22+ (see .nvmrc)
npm ci
npm run dev            # Local Vite dev server
npm run typecheck      # TypeScript strict check
npm run test:content   # Linux checklist coverage + Zod/safety/course-concept/scene validation
npm test               # Vitest unit & integration suite
npm run build          # Production build into dist/ (base: "/")
```

---

## Cloudflare Pages Deployment Strategy

Responsibility is split cleanly to avoid duplicate production deployments:

1. **Cloudflare Pages Git Integration (Production & PR Previews):**
   - Production branch: `main`
   - Root directory: `/`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION=22`
   - Security headers served automatically from `public/_headers`.
2. **GitHub Actions (`.github/workflows/deploy.yml` — CI Only):**
   - Runs on push/PR to `main` on Node 22: `npm ci`, `npm run typecheck`, `npm run test:content`, `npm test`, `npm run build`.
   - Does **not** deploy to GitHub Pages.
3. **Wrangler CLI (Local Dev, Preview Branches, or Manual Fallback):**
   ```bash
   # Local preview with Cloudflare Pages _headers
   npx wrangler pages dev dist

   # Safe preview branch deployment (never collides with production)
   npx wrangler pages deploy dist --project-name=linuxtro --branch=preview-check

   # Manual production deploy ONLY when Cloudflare Git auto-deploy is disabled
   npx wrangler pages deploy dist --project-name=linuxtro --branch=main
   ```

---

## Repeatable Rocky Linux 9.x Lab Verification Procedure

Labs labeled `pending owner VM verification` or `Simulated (pending real Rocky Linux 9.x VM capture)` must keep that status until real VM evidence is collected:

1. Provision a **disposable Rocky Linux 9.x VM** (never run `needs-root` or `loop-device-only` labs on a production host).
2. Run the read-only capability check:
   ```bash
   bash scripts/lab-preflight/check.sh
   ```
3. Execute each lab's `setup` → `command` → `cleanup` in order, verifying expected output and confirming zero leftover loop devices (`losetup -a`), mounts (`findmnt`), temporary systemd units (`/run/systemd/system/lt-*`), or backing files (`/var/tmp/lt_*`).
4. Record the tested OS and kernel version (`cat /etc/os-release && uname -r`) in `capturedOn` only after actual execution succeeds. Do not fabricate outputs.
