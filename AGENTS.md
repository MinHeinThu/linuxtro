# AGENTS.md (v4) — Book-First Curriculum, Hands-On Labs & Certification-Grade Exams

> **Status: authoritative architecture contract.** v4 supersedes v3.
> v3's engine work (sequential lab gates, `PracticalExamEngine`, content validation) is already implemented.
> **Extend and wire it — do not rebuild it.**
>
> **Immediate objective:** convert the 10-course, track-based curriculum into a **book-first, chapter-ordered curriculum** for four roles, with deep Burmese explanations, gated hands-on labs, diagnostic quizzes, and performance-based mock exams.
>
> **Golden rule:** If the book and the current course disagree, **the book wins**. If the book's order is not teachable, record the reason and reorder explicitly — never silently invent a "track" and call it a chapter.

---

## 0. Read Me First

### 0.1 What this project is
Linuxtro is a static, interactive study platform for learning **Linux Sysadmin, DevOps Engineer, Cloud Engineer, and SRE** job skills. Content is written in **Burmese explanations with English technical vocabulary**, backed by real books, hands-on Rocky Linux / local-tool labs, and unguided practical exams. Production is Cloudflare Pages (`base: "/"`, HashRouter, no backend).

### 0.2 What changed in v4
| v3 | v4 |
|---|---|
| Courses 02–10 organized as "Tracks A–H", "Tracks 1–21", etc. | Each course is a **1:1 sequence of book chapters**, in book order. |
| Levels optional / inconsistent | Every chapter has exactly one level: **Beginner → Intermediate → Advanced**, monotonic with chapter order. |
| Thin modules allowed (150–280 words, 0 labs, 1 quiz) | Hard depth floors per level for explanation, labs, and quizzes. |
| Exams were 2-milestone files, not wired into the UI | Every course has **≥3 practical exams, ≥3 milestones each**, rendered by `PracticalExamEngine`. |
| Linux exams lived in `src/data/mockExams.ts` | Linux exams move to `exams.json`, RHCSA/RHCE-grade, end-state graded. |
| Design/style rules scattered | §7 is a **design freeze**; the current Systems Monograph design and `TermTooltip` vocabulary highlighting are non-negotiable. |
| All-or-nothing content rewrite | **Migration ratchet**: `legacy` course → `migrated` course, one course at a time. |

### 0.3 Migration ratchet (important)
Every course manifest has `status: "legacy" | "migrated"`.
- **`legacy`**: existing track modules may remain temporarily. The audit reports TODOs; only schema/safety rules are hard failures.
- **`migrated`**: the course has been converted to book order and must satisfy **all** rules in §3–§5. The validator hard-fails any violation.
- A course may be flipped to `migrated` only when its full chapter map, labs, quizzes, and 3 exams pass `npm run content:audit`.
- Do not add new track modules to a legacy course. The only work allowed on a legacy course is migration.

### 0.4 Execution rhythm
- **One chapter = one logical commit** (manifest entry + `content.mdx` + `labs.json` + `quiz.json` + optional traces/diagram + validation).
- **One course = one phase** in §9. Do not start the next course before the current course is `migrated` and committed.
- Run `npm run typecheck && npm run test:content && npm test` before every commit.
- If a rule is impossible for a specific book chapter, record the exception in the chapter's `depthExceptionMy` field and explain it in the commit body. Do not silently lower quality.

---

## 1. Mission and Non-Negotiables

The learner must finish this platform able to **do the job**, not just answer multiple-choice questions.

### P1 — Book-first, 1:1
Every **core** chapter maps to exactly one book chapter (or one clearly scoped TOC section when a book chapter is huge). No "Track A/B/C" modules. No orphan topics.

### P2 — Book order is the default
Restore the book's chapter order unless there is a documented prerequisite inversion. Every reorder records `bookOrder`, `courseOrder`, `orderRationaleMy`, and `prerequisiteCodes`. Levels never regress.

### P3 — Three-act level ramp
Each course runs **Beginner → Intermediate → Advanced** in chapter order. Level is required, visible in the UI, and used for exam coverage and progress badges. See §3.3.

### P4 — Every chapter is a complete learning unit
Every chapter ships **all three**:
1. **Explanation** — full Burmese prose, English technical terms with meanings.
2. **Labs** — gated, hands-on, verifiable.
3. **Quiz** — diagnostic, with explanations and distractor reasoning.
Optional extras: 2D/3D diagrams, command traces, role labs.

### P5 — Explanation means explanation
No outline-only chapters, no "summary + bullet list" substitutes, no over-compaction. Explain the mental model, the mechanics, and the production failure modes. Preserve the author's nuance and warnings.

### P6 — Labs teach job skills
Labs are not command-copy exercises. They must require diagnosis, state inspection, repair, and verification. Every step is gated; the next step stays locked until the previous gate passes.

### P7 — Exams are performance-based
No multiple-choice questions in exams. The learner receives a broken system, a ticket-style objective, and end-state gates. Grading evaluates the **final system state**, never the path taken. Linux exams must be at **RHCSA/RHCE performance level**.

### P8 — Design freeze
The current UI is good and must be preserved: Systems Monograph palette, flat UI, zero box-shadow, collapsible sidebar, chapter tabs, monospace labels, `DiagramStage`, 3D with 2D fallback, and especially **`TermTooltip` technical-vocabulary highlighting**. See §7.

### P9 — Safety and honesty
No real disk devices. No live cloud mutations by default. No fabricated `capturedOn` outputs. No long copyrighted excerpts. If a lab is simulated, say so.

### P10 — Incremental, committed migration
One chapter, one commit. Tests before commit. Conventional Commits. The user can always roll back a single chapter.

---

## 2. Current-State Audit (What to Keep, What to Replace)

### 2.1 Keep (do not regress)
1. **Course 01 Linux depth** — 18 chapter dirs, 139 labs / 149 gated steps, 348 quizzes, 3 performance-based mock exams, real Rocky Linux safety rules. This is the gold standard for depth and lab safety.
2. **Design system** — `src/styles/tokens.css`, `src/styles/global.css`, `preview.html`, header prompt, sidebar, tabs, `DiagramStage`, 3D fallback, reduced-motion.
3. **Vocabulary UX** — `TermTooltip`, `CourseRichText` auto-injection, `CourseTermsBar`, `courseGlossary.ts`, `concepts.ts`.
4. **Engines** — `LabRunner` sequential gates, `StepPlayer`, `TraceReplay`, `QuizEngine`, `PracticalExamEngine`, `ExamEvaluator`.
5. **Safety validation** — `scripts/validate-content.ts` command-safety rules (R5), loop-device isolation, host `/etc/fstab` and `/etc/systemd/system` protections.
6. **Build targets** — Vite + React 19 + TypeScript strict + MDX, static Cloudflare Pages, HashRouter.

### 2.2 Replace (the actual problem)
All non-Linux courses are **modularized but thin and track-based**:

| Course | Current shape | Hard problem |
|---|---|---|
| 02 Git | 8 track modules, 6 lab steps, 11 quizzes | Pro Git has **10 chapters**; modules are "Tracks 1–21" |
| 03 Docker/Podman | 8 track modules, 4 lab steps, 11 quizzes | Container Security has **16 chapters**; many modules have **0 labs** |
| 04 CI/CD | 6 track modules, 5 lab steps, 11 quizzes | Book has **20 chapters**; content is 477–710 words/module |
| 05 AWS | 10 track modules, 6 lab steps, 12 quizzes | SAA-C03 guide has **16 chapters**; 441–661 words/module |
| 06 IaC | 6 track modules, 3 lab steps, 10 quizzes | Terraform book has **10 chapters**; **207–278 words/module** |
| 07 K8s | 9 track modules, 3 lab steps, 11 quizzes | K8s Up & Running has **16 chapters**; **160–255 words/module** |
| 08 SRE | 7 track modules, 3 lab steps, 9 quizzes | Becoming SRE has **18 chapters**; **156–256 words/module** |
| 09 Go | 20 modules, 5 lab steps, 15 quizzes | Already chapter-ordered, but labs/quizzes are missing |
| 10 Capstone | 6 milestones, 2 lab steps, 7 quizzes | No book; must become role-based integration gauntlets |
| Exams | Non-Linux: 3 `exams.json` files per course, **2 milestones each**; Linux: 3 legacy `mockExams.ts` exams (6 tasks) | Not wired into UI; legacy `mockExams.ts` still drives Linux exams and reveals solutions |

**Also replace:**
- `CourseTrack` flat model with no `primaryBook`, `bookChapter`, `levelBands`, or `roleTags`.
- `CourseModule.level` optional; UI falls back to "STUDY MODULE".
- `contentMdx` optional; some modules still render `deepDiveMy` bullet lists instead of a real explanation.
- `PracticalExamEngine` exists but no page renders it; `ExamsPage` still renders the legacy `MockExam` task list and reveals `solutionCmd`.
- `courseGlossary.ts` only covers Courses 02–05; it must cover all 10.
- Validator checks shapes, not book order, depth, level monotonicity, exam minimums, or vocabulary coverage.

### 2.3 Target shape
| Course | Target modules | Target level bands (B/I/A) | Target exams |
|---|---|---|---|
| 01 Linux | 18 (L.0–L.17) | 6 / 6 / 6 | 3 RHCSA/RHCE-grade |
| 02 Git | 10 core + 3 optional appendices | 3 / 4 / 3 | 3 practical |
| 03 Docker/Podman | 17 (D.0 + 16 core) | 6 / 6 / 5 | 3 practical |
| 04 CI/CD | 20 | 7 / 8 / 5 | 3 practical |
| 05 AWS | 16 | 5 / 6 / 5 | 3 practical |
| 06 IaC | 10 | 3 / 4 / 3 | 3 practical |
| 07 K8s | 16 | 5 / 6 / 5 | 3 practical |
| 08 SRE | 18 | 6 / 6 / 6 | 3 practical |
| 09 Go | 20 (GO.0 + 19 chapters) | 7 / 6 / 7 (incl. GO.0 & GO.19) | 3 practical |
| 10 Capstone | 5 role gauntlets | Int/Adv | 4 role + 1 final |

> The counts above are **core** chapters. Optional appendices/supplementary chapters are listed separately and never replace core chapters.

---

## 3. Canonical Curriculum (Book → Course → Chapter)

### 3.1 Course map

| # | Course ID | Title | Primary book (edition) | Core chapters | Course modules |
|---|---|---|---|---|---|
| 01 | `linux` | Linux Sysadmin & RHCSA/RHCE | *How Linux Works* (3rd) — Brian Ward | 17 + Preface | 18 |
| 02 | `git` | Git & GitHub | *Pro Git* (2nd) — Chacon & Straub | 10 (+ appendices A–C) | 10 (+3 optional) |
| 03 | `docker` | Docker, Podman & Container Isolation | *Container Security* (2nd) — Liz Rice | 16 | 17 (D.0 orientation + 16) |
| 04 | `cicd` | CI/CD & Supply-Chain Security | *Continuous Delivery Pipelines* — Dave Farley | 20 | 20 |
| 05 | `aws` | AWS Cloud Architecture | *AWS Certified Solutions Architect – Associate (SAA-C03) Cert Guide* | 16 | 16 |
| 06 | `iac` | Infrastructure as Code (Terraform) | *Terraform: Up & Running* (3rd) — Yevgeniy Brikman | 10 | 10 |
| 07 | `k8s` | Kubernetes & GitOps | *Kubernetes: Up and Running* (3rd) — Burns, Beda, Hightower, Evenson | 16 | 16 |
| 08 | `sre` | Observability & SRE | *Becoming SRE* — David N. Blank-Edelman | 18 | 18 |
| 09 | `go` | Go — Basics to Backend | *Go လေ့လာရန် စာအုပ် — အခြေခံမှ Backend အထိ* | 18 core + Ch19 supp. | 20 (GO.0 + 19) |
| 10 | `capstone` | Role Certification Gauntlet | Integration (no single book) | — | 5 |

**Optional/supplementary chapters** (never counted as core):
- Git: `G.A` Git in Other Environments, `G.B` Embedding Git in Your Applications, `G.C` Git Commands.
- SRE: `S.A` Letters to a Young SRE, `S.B` Advice from Former SREs, `S.C` SRE Resources.
- Go: `GO.19` Clean Code & Idiomatic Go (supplementary, Advanced).
- K8s: use *Kubernetes the Hard Way* (`source/kubernetes-the-hard-way/`) as a **BeyondBook lab source**, not as extra chapters.

### 3.2 Local source books (gitignored; never commit)

| Course | Local source | Notes |
|---|---|---|
| 01 | `dokumen 1.pdf` | How Linux Works, 3rd Ed. Use PyMuPDF/pypdf TOC. |
| 02 | `source/progit2/*.asc` | Pro Git 2nd Ed. Use `ch01`–`ch10` and appendices. |
| 03 | `dokumen.pub_container-security-*.pdf` | Container Security, 2nd Ed. Supplement with `source/oci-runtime-spec/` and Docker/Podman docs. |
| 04 | `dokumen.pub_continuous-delivery-pipelines-*.pdf` | 20 chapters, three parts. Supplement with `source/slsa/`. |
| 05 | `dokumen.pub_aws-certified-solutions-architect-*.epub` | SAA-C03 Cert Guide. Supplement with `source/AWS_Well-Architected_Framework.pdf`. |
| 06 | `dokumen.pub_terraform-up-and-running-*.pdf` | 3rd Ed., 10 chapters. Use local provider/LocalStack for labs. |
| 07 | `Kubernetes Up and Running, 3rd Edition.pdf` | 16 chapters. Supplement with `source/kubernetes-the-hard-way/`. |
| 08 | `dokumen.pub_becoming-sre-*.pdf` | 18 chapters. Supplement with Prometheus/OpenTelemetry/Grafana docs for applied labs. |
| 09 | `Go လေ့လာရန် စာအုပ် — အခြေခံမှ Backend အထိ.md` | 18 core + Ch19. Supplement with `source/uber-go-guide/`. |
| 10 | — | Integration of Courses 01–09; no primary book. |

**Copyright rule:** read local books for research, extract TOC and short evidence, but **never paste long excerpts**. Paraphrase in Burmese and cite book + edition + chapter/section/page. Short quotations (<25 words) are allowed with citation. Never commit PDFs, EPUBs, or `source/`.

### 3.3 Level bands (three-act ramp)

| Course | Beginner | Intermediate | Advanced |
|---|---|---|---|
| 01 Linux | L.0–L.5 | L.6–L.11 | L.12–L.17 |
| 02 Git | G.1–G.3 | G.4–G.7 | G.8–G.10 |
| 03 Docker | D.0–D.5 | D.6–D.11 | D.12–D.16 |
| 04 CI/CD | CI.1–CI.7 (Part I) | CI.8–CI.15 (Part II) | CI.16–CI.20 (Part III) |
| 05 AWS | A.1–A.5 | A.6–A.11 | A.12–A.16 |
| 06 IaC | TF.1–TF.3 | TF.4–TF.7 | TF.8–TF.10 |
| 07 K8s | K.1–K.5 | K.6–K.11 | K.12–K.16 |
| 08 SRE | S.1–S.6 | S.7–S.12 | S.13–S.18 |
| 09 Go | GO.0–GO.6 | GO.7–GO.12 | GO.13–GO.19 |
| 10 Capstone | — (prereq) | CAP.1–CAP.2 | CAP.3–CAP.5 |

**Rules:**
1. Level is **required** on every chapter/manifest entry. No `STUDY MODULE` fallback.
2. Levels are **monotonic** in `courseOrder`: once a course enters Intermediate, it cannot return to Beginner.
3. Bands are part of the course manifest and validated against chapter levels.
4. Orientation modules (`L.0`, `D.0`, `GO.0`) are **Beginner**.
5. Optional appendices/supplementary chapters are **Advanced** and placed after core chapters.
6. A level is a **learning ramp position**, not a comment on the reader's intelligence. Write the orientation pass for every level; scale the production-depth section by level.

### 3.4 Chapter maps (core chapters, in teaching order)

Legend: **B** = Beginner, **I** = Intermediate, **A** = Advanced. Code format is `<PREFIX>.<book chapter>`; section references inside content still use the book's own numbering (e.g., `4.2`).

#### 01. Linux — *How Linux Works* (3rd Ed.)

| Level | Chapters |
|---|---|
| **B** | L.0 Preface · L.1 The Big Picture · L.2 Basic Commands and Directory Hierarchy · L.3 Devices · L.4 Disks and Filesystems · L.5 How the Linux Kernel Boots |
| **I** | L.6 How User Space Starts · L.7 System Configuration: Logging, System Time, Batch Jobs, and Users · L.8 A Closer Look at Processes and Resource Utilization · L.9 Understanding Your Network and Its Configuration · L.10 Network Applications and Services · L.11 Introduction to Shell Scripts |
| **A** | L.12 Network File Transfer and Sharing · L.13 User Environments · L.14 A Brief Survey of the Linux Desktop and Printing · L.15 Development Tools · L.16 Introduction to Compiling Software from C Source Code · L.17 Virtualization |

#### 02. Git — *Pro Git* (2nd Ed.)

| Level | Chapters |
|---|---|
| **B** | G.1 Getting Started · G.2 Git Basics · G.3 Git Branching |
| **I** | G.4 Git on the Server · G.5 Distributed Git · G.6 GitHub · G.7 Git Tools |
| **A** | G.8 Customizing Git · G.9 Git and Other Systems · G.10 Git Internals |
| Optional | G.A Git in Other Environments · G.B Embedding Git in Your Applications · G.C Git Commands |

#### 03. Docker/Podman — *Container Security* (2nd Ed.)

| Level | Chapters |
|---|---|
| **B** | D.0 Container Quick Start (Docker/Podman orientation, BeyondBook) · D.1 Container Security Threats · D.2 Linux System Calls, Permissions, and Capabilities · D.3 Control Groups · D.4 Container Isolation · D.5 Virtual Machines |
| **I** | D.6 Container Images · D.7 Supply Chain Security · D.8 Software Vulnerabilities in Images · D.9 Infrastructure as Code and GitOps · D.10 Strengthening Container Isolation · D.11 Breaking Container Isolation |
| **A** | D.12 Container Network Security · D.13 Securely Connecting Components · D.14 Passing Secrets to Containers · D.15 Container Runtime Protection · D.16 Containers and the OWASP Top 10 |

> D.0 is an orientation module for `docker run`, `podman run`, Dockerfile, Compose, and rootless setup. It is **not** a book chapter and does not change the book order.
> *Container Security* is the primary available book; Docker/Podman operations are covered by D.0 and the applied labs. If a dedicated Docker/Podman book is added later, it becomes primary and *Container Security* becomes the security track.

#### 04. CI/CD — *Continuous Delivery Pipelines*

| Level | Chapters |
|---|---|
| **B (Part I)** | CI.1 Introduction to Continuous Delivery · CI.2 What is a Deployment Pipeline? · CI.3 How to Build a Deployment Pipeline · CI.4 Test Driven Development · CI.5 Automate Nearly Everything · CI.6 Version Control · CI.7 The Development Environment |
| **I (Part II)** | CI.8 The Commit Cycle · CI.9 The Artifact Repository · CI.10 The Acceptance Stage · CI.11 Manual Testing · CI.12 Performance Testing · CI.13 Testing Non-Functional Requirements · CI.14 Testing Data and Data Migration · CI.15 Release Into Production |
| **A (Part III)** | CI.16 Infrastructure As Code · CI.17 Regulation and Compliance · CI.18 Measuring Success · CI.19 The LMAX Case Study · CI.20 The Role of the Deployment Pipeline |

#### 05. AWS — *SAA-C03 Cert Guide*

| Level | Chapters |
|---|---|
| **B** | A.1 Understanding the Foundations of AWS Architecture · A.2 The AWS Well-Architected Framework · A.3 Designing Secure Access to AWS Resources · A.4 Designing Secure Workloads and Applications · A.5 Determining Appropriate Data Security Controls |
| **I** | A.6 Designing Resilient Architecture · A.7 Designing Highly Available and Fault-Tolerant Architecture · A.8 High-Performing and Scalable Storage Solutions · A.9 Designing High-Performing and Elastic Compute Solutions · A.10 Determining High-Performing Database Solutions · A.11 High-Performing and Scalable Networking Architecture |
| **A** | A.12 Designing Cost-Optimized Storage Solutions · A.13 Designing Cost-Effective Compute Solutions · A.14 Designing Cost-Effective Database Solutions · A.15 Designing Cost-Effective Network Architectures · A.16 Final Preparation |

#### 06. IaC — *Terraform: Up & Running* (3rd Ed.)

| Level | Chapters |
|---|---|
| **B** | TF.1 Why Terraform · TF.2 Getting Started with Terraform · TF.3 How to Manage Terraform State |
| **I** | TF.4 How to Create Reusable Infrastructure with Terraform Modules · TF.5 Terraform Tips and Tricks: Loops, If-Statements, Deployment, and Gotchas · TF.6 Managing Secrets with Terraform · TF.7 Working with Multiple Providers |
| **A** | TF.8 Production-Grade Terraform Code · TF.9 How to Test Terraform Code · TF.10 How to Use Terraform as a Team |

#### 07. Kubernetes — *Kubernetes: Up and Running* (3rd Ed.)

| Level | Chapters |
|---|---|
| **B** | K.1 Creating and Running Containers · K.2 Deploying a Kubernetes Cluster · K.3 Common kubectl Commands · K.4 Pods · K.5 Labels and Annotations |
| **I** | K.6 Service Discovery · K.7 HTTP Load Balancing with Ingress · K.8 ReplicaSets · K.9 Deployments · K.10 DaemonSets · K.11 Jobs |
| **A** | K.12 Integrating Storage Solutions and Kubernetes · K.13 Accessing Kubernetes from Common Programming Languages · K.14 Securing Pods · K.15 Policy and Governance for Kubernetes Clusters · K.16 Multi-cluster Application Deployments |

> GitOps/ArgoCD is a **BeyondBook applied lab** attached to K.9/K.15, not a replacement chapter. The book's chapter order stays intact.

#### 08. SRE — *Becoming SRE*

| Level | Chapters |
|---|---|
| **B** | S.1 First Things First · S.2 SRE Mindset · S.3 SRE Culture · S.4 Talking About SRE (SRE Advocacy) · S.5 Preparing to Become an SRE · S.6 Getting to SRE from… |
| **I** | S.7 Hints for Getting Hired as an SRE · S.8 A Day in the Life of an SRE · S.9 Establishing a Relationship to Toil · S.10 Learning from Failure · S.11 Organizational Factors for Success · S.12 How SRE Can Fail |
| **A** | S.13 SRE from a Business Perspective · S.14 The Dickerson Hierarchy of Reliability (A Good Place to Start) · S.15 Fitting SRE into Your Organization · S.16 SRE Organizational Evolutionary Stages · S.17 Growing SRE in Your Org · S.18 Conclusion |
| Optional | S.A Letters to a Young SRE · S.B Advice from Former SREs · S.C SRE Resources |

> Prometheus/PromQL, SLO burn-rate, dashboard-as-code, and incident/postmortem labs are **applied role labs** attached to the relevant chapters (especially S.9, S.10, S.14, S.15). They are marked `<BeyondBook>` and do not replace the book's chapters.

#### 09. Go — *Go လေ့လာရန် စာအုပ်*

| Level | Chapters |
|---|---|
| **B** | GO.0 Orientation (book roadmap) · GO.1 Go Basics, Setup & First Program · GO.2 Variables, Types, Zero Values & Constants · GO.3 Functions, Control Flow & `defer` · GO.4 Pointers, Arrays, Slices & Maps · GO.5 Structs & Methods · GO.6 Interfaces & the Nil Interface Gotcha |
| **I** | GO.7 Error Handling (`%w`, `errors.Is`, `errors.As`, `panic`/`recover`) · GO.8 Packages, Modules & `internal/` Architecture · GO.9 Goroutines, WaitGroups & Channels · GO.10 `sync`, `select` & `context` · GO.11 Generics (Use Only When Needed) · GO.12 Testing, Table-Driven Tests, Benchmarks & Mocks |
| **A** | GO.13 `net/http` First HTTP Server · GO.14 JSON, Validation & Error → HTTP Status · GO.15 Middleware Chain & Request Context · GO.16 PostgreSQL & `pgx/v5` · GO.17 12-Factor Config, `slog` & Graceful Shutdown · GO.18 Capstone Tasks API, `httptest` & Distroless Docker |
| Supplementary | GO.19 Clean Code & Idiomatic Go Best Practices (Advanced) |

#### 10. Capstone — Role Certification Gauntlets

| Level | Module |
|---|---|
| **I** | CAP.1 Linux Sysadmin Gauntlet — storage, services, SELinux/firewalld, networking, boot recovery |
| **I** | CAP.2 DevOps Delivery Gauntlet — Git → CI/CD → IaC → K8s → observability |
| **A** | CAP.3 Cloud Architecture Gauntlet — AWS + Terraform + K8s + cost/DR |
| **A** | CAP.4 SRE Reliability Gauntlet — SLO/error budget, alerting, incident, postmortem, DR drill |
| **A** | CAP.5 Final Cold-Fix — cross-course broken production system, unguided |

### 3.5 Role learning paths

These are the canonical paths the product should expose on the home page. Chapter subsets are **minimums**; a learner may take more.

| Role | Core sequence | Required practical exams | Capstone |
|---|---|---|---|
| **Linux Sysadmin** | 01 Linux (all) → 02 Git G.1–G.3, G.8 → 03 Docker D.0–D.4, D.6, D.10–D.11 → 07 K8s K.1–K.3 (optional) | Linux 3; Git 1; Docker 1 | CAP.1 |
| **DevOps Engineer** | 01 Linux L.0–L.12, L.15–L.17 → 02 Git (all core) → 03 Docker (all) → 04 CI/CD (all) → 06 IaC (all) → 07 K8s (all) → 09 Go GO.1–GO.18 | Linux 1; Git 1; Docker 1; CI/CD 2; IaC 2; K8s 2; Go 1 | CAP.2 |
| **Cloud Engineer** | 01 Linux L.0–L.11, L.17 → 02 Git G.1–G.3, G.8 → 03 Docker D.1–D.4, D.6, D.10, D.14 → 05 AWS (all) → 06 IaC (all) → 07 K8s K.1–K.3, K.6–K.9, K.12, K.14 → 08 SRE S.1–S.3, S.9–S.10, S.14–S.15 | Linux 1; AWS 3; IaC 2; K8s 1 | CAP.3 |
| **SRE** | 01 Linux L.0–L.11, L.17 → 02 Git G.1–G.3, G.8 → 03 Docker D.1–D.4, D.6, D.10–D.15 → 04 CI/CD CI.1–CI.6, CI.8–CI.10, CI.15–CI.18 → 07 K8s (all) → 08 SRE (all) → 09 Go GO.1–GO.18 | Linux 1; K8s 2; SRE 3; CI/CD 1 | CAP.4 |

**Role tags:** every chapter declares `roleTags: ("linux-sysadmin" | "devops" | "cloud" | "sre")[]`. Role paths use these tags; the home page filters by them.

---

## 4. Chapter Content Contract

### 4.1 Directory layout and mandatory files

**Non-Linux courses**
```
src/curriculum/<courseId>.json                  # manifest (source of truth)
src/courses/<courseId>-book/
  m00/  (optional orientation: D.0, GO.0)
  m01/  (book chapter 1)
    meta.json          # display + book mapping + level + outcomes
    content.mdx        # explanation (MANDATORY for core chapters)
    labs.json          # MANDATORY
    quiz.json          # MANDATORY
    traces.json        # required if any lab step has a traceId
    diagram-steps.json # optional 2D scene data
  ...
  exams.json           # MANDATORY: ≥3 practical exams
```

**Linux course**
```
src/chapters/chNN-slug/
  chapter.meta.json    # extend with level/bookChapter/roleTags/bookSections
  checklist.json
  concepts.json
  content.mdx
  labs.json
  quiz.json
  traces.json
  scenes.tsx / scenes2d.tsx / scenes3d.tsx
src/courses/linux-book/exams.json   # migrated RHCSA/RHCE exams
```

**Manifest fields for each chapter** (all required):
`code`, `kind` (`book-chapter | orientation | appendix | capstone`), `bookChapter`, `bookOrder`, `courseOrder`, `level`, `titleEn`, `titleMy`, `dir`, `bookSections`, `roleTags`, `learningOutcomesMy` (≥3), `estimatedMinutes`.
Optional: `prerequisites`, `supplementary`, `orderRationaleMy`, `depthExceptionMy`.

### 4.2 Explanation contract (`content.mdx`)

Every core chapter must be a **real explanation**, not a summary. Structure:

1. **Learning outcomes** — 3–5 Burmese bullets: "ဒီအခန်းပြီးရင် … လုပ်နိုင်မည်" (job-task phrasing).
2. **Orientation pass (Beginner mental model)** — everyday analogy, the problem the chapter solves, zero unexplained jargon. Every technical term gets a `<TermTooltip>` on first use.
3. **Mechanics pass (Intermediate)** — how the components interact, the exact configs/flags/files, the workflow, and one worked example.
4. **Production depth pass (Advanced)** — what happens under the hood, failure modes, edge cases, observability, security, and what changes at scale.
5. **Chapter recap** — 5–8 "what to keep" points, plus 1–2 diagnostic questions that point to the quiz.
6. **References** — book chapter/section/page; `<SectionRef>` for citations; `<BeyondBook>` for material not in the primary book.

**Depth floors (prose, excluding code fences and JSX):**
| Chapter kind | Minimum words | Minimum H3 sections |
|---|---|---|
| Orientation | 1,000 | 3 |
| Beginner book chapter | 1,500 | 5 |
| Intermediate book chapter | 2,000 | 6 |
| Advanced book chapter | 2,500 | 7 |
| Capstone module | 2,000 | 5 |

**Style rules:**
- Burmese for explanation, analogies, warnings, hints, and quiz explanations.
- English for technical terms, commands, flags, file paths, and code.
- First occurrence of a technical term: explicit `<TermTooltip term="..." meaningMy="..." sectionRef="..." />` with a Burmese meaning (1–2 sentences). Subsequent occurrences may rely on glossary auto-injection.
- Every chapter must include at least one `<Warning>` and at least one `<BeyondBook>` (production/role depth) where relevant.
- No over-compaction. Preserve the author's core values, mental models, nuances, and warnings.
- No invented book claims. If a topic is not in the primary book, label it `<BeyondBook>` and cite the supplementary source.
- Do not force inline CLI drills into the reading section; practice belongs in labs. Short illustrative snippets are allowed.

### 4.3 Lab contract (`labs.json`)

**Floors:**
| Level | Labs per chapter | Gated steps total |
|---|---|---|
| Orientation | 1 | 2 |
| Beginner | 2 | 4 |
| Intermediate | 2 | 5 |
| Advanced | 3 | 7 |
| Linux numbered chapter (all levels) | 6 | 8 |
| Capstone module | 3 | 9 |

**Each step MUST have:**
- `id`, `titleMy` (Burmese), `setup` (prepare/break state), `command` (the learner's task), `runAs`, `risk`, `tier`.
- `predictPromptMy` — learner predicts the outcome before running.
- `expect` — concrete output rules.
- `gate` — `{ validator, failHintMy, passTraceMy }` with a valid `kind:value;...` expression.
- `traceId` — must resolve in `traces.json` (or a registered course trace).
- `animation` — registered scene + phases.
- `cleanup` — restores state; no leftovers.
- `capturedOn` — real OS/tool version, or `simulated` with `simulatedFallback: true` and an explicit note.

**Teaching rules:**
- Prefer **diagnose → repair → verify** over copy-paste. Use `breakItMy` where safe.
- At least one **book-anchored lab** per chapter (directly exercises the chapter's concept).
- At least one **role-applied lab** per level band (a real job task), marked `beyondBook: true` when it goes beyond the book.
- Gates must validate **state/config/evidence**, not just echo a string the learner typed.
- Sequential gate enforcement is mandatory; no skip button, no bypass.
- Every lab must be runnable on a **disposable Rocky Linux 9/10 VM** (or the documented local tool sandbox) and must clean up completely.

**Safety rules (hard):**
- No real disk devices (`/dev/sd*`, `/dev/nvme*`, `/dev/vd*`, `/dev/hd*`). Storage labs use isolated `/dev/loop*` backed by files in `/var/tmp/lt_*`.
- No direct writes to host `/etc/fstab`; use isolated tab files / `mount -T`.
- No persistent `/etc/systemd/system/` changes without isolation; prefer `/run/systemd/system/`.
- No broad `rm -rf /`, `/etc`, `/var`, `/usr`, `/home`, `/mnt`, `/srv`, `~`, `$HOME`.
- No `losetup -D` / `--detach-all`; detach only tracked loop devices.
- AWS labs: LocalStack or a dedicated sandbox account with budget alarms; prefer `--dry-run`, `terraform plan`, IAM policy simulation. **Never** mutate a shared/production account.
- Kubernetes labs: `kind`, `k3s`, or minikube locally; never a shared cluster.
- Docker labs: rootless Podman preferred; never `--privileged` on the host.
- SRE labs: local Prometheus/Grafana/Alertmanager; no real PagerDuty/on-call integration.
- CI/CD labs: local runners/`act`/scripts; no real repository secrets.

### 4.4 Quiz contract (`quiz.json`)

**Floors:** Orientation 3; Beginner 5; Intermediate 6; Advanced 8; Linux numbered chapter 8 (existing chapters already exceed this); Capstone 6.

**Required mix per chapter:**
- ≥3 different `type` values from `mcq`, `command-fill`, `output-interpret`, `ordering`, `predict-reveal`, `spot-the-bug`.
- ≥1 `output-interpret`.
- ≥1 `command-fill` or `spot-the-bug`.
- Difficulty: ≥2 `core`, ≥1 `deep`.
- Every question: `explainMy` explains why the right answer is right **and** why the tempting wrong answer is wrong.
- Every MCQ option: `distractorWhyMy` entry (no missing distractors).
- `conceptIds` must exist in `COURSE_CONCEPT_REGISTRY` for that course; `sectionRef` must equal the chapter code (e.g., `G.3`).
- Quizzes test diagnosis and mental models, not memorized lab commands. No question whose answer is "run the exact command from lab step 2".

### 4.5 Visuals and traces (optional but encouraged)
- Prefer existing `DiagramStage` for 2D; register every scene in `SCENE_REGISTRY`.
- 3D scenes must be lazy-loaded and have a 2D fallback (`fallbackSceneId`).
- Use 3D only for genuinely spatial concepts (kernel layers, VFS/OverlayFS, VPC routing, control-plane loops). Do not add 3D for decoration.
- Traces must explain layers and evidence in Burmese; they are not a second explanation.
- New scenes need `descriptionMy`, `layers`, `supportsPhases`, and a mobile/reduced-motion fallback.

### 4.6 Chapter Definition of Done
A chapter is done only when all are true:
- [ ] Manifest entry exists, in book order, with correct level and role tags.
- [ ] `content.mdx` meets the word/section floor and contains learning outcomes, 3 passes, recap, references.
- [ ] At least 3 explicit `<TermTooltip>` usages (or glossary-backed terms) with Burmese meanings; new terms added to `courseGlossary.ts`.
- [ ] `labs.json` meets lab/step floors; every step has a valid gate, cleanup, and `capturedOn`.
- [ ] `quiz.json` meets count/type floors; every MCQ has distractor reasoning.
- [ ] `npm run typecheck && npm run test:content` passes.
- [ ] No fabricated outputs; simulated labs are labeled.
- [ ] No design regressions (§7).

---

## 5. Hands-On Exam Contract

### 5.1 Global rules (all courses)
- **No MCQ, no fill-in-the-blank, no "which command" questions.** Exams are performance-based.
- The learner receives a **broken system state** + ticket-style objectives; they repair it independently.
- Grading uses **end-state gates** only. The engine must never inspect command history.
- Milestones unlock sequentially; milestone N+1 stays locked until N's gates pass.
- No solution commands in the schema or UI. `failHintMy` is diagnostic, not a walkthrough. Post-exam debrief may explain the verified end state, never a step-by-step recipe. The legacy `mockExams.ts` solutions are deleted when Linux migrates in Phase 1.
- Each course: **≥3 exams**, **≥3 milestones each** (Linux ≥6), **≥100 points per exam** (Linux exams are 300 points each), **pass ≥70%**, **60–180 minutes**.
- Each milestone: **≥2 gates**, at least one positive and one negative (`absent`) where meaningful.
- Each exam declares `chapterRefs`, `level`, `roleTags`, `targetDistro` (or tool sandbox), `setupCmd`, `cleanup`, `safetyNoteMy`.
- For book-based courses, the union of exam `chapterRefs` must cover **≥80% of core chapters** and **all three level bands**. Capstone exams are exempt from book-chapter coverage but must cover their role outcomes.
- Setup/cleanup must be idempotent, safe, and restore the environment.

### 5.2 Schema extensions (`src/schema/exam.ts`)
Add and validate:
- `ExamGateKind`: `regex | contains | absent | exitCode | state | config`
  - `state`: evidence must contain the expected state token(s), e.g. `active`, `mounted`, `LISTEN`.
  - `config`: evidence must contain a config-validity marker, e.g. `syntax OK`, `valid`, `PASS`.
- `ExamMilestone.chapterRefs: string[]` (min 1), `ExamMilestone.roleOutcomeMy: string`.
- `PracticalExam.level: "Beginner" | "Intermediate" | "Advanced" | "Comprehensive"`.
- `PracticalExam.chapterRefs: string[]`, `PracticalExam.roleTags: Role[]`.
- `PracticalExam.passingScore` is derived from `passPercent`; no separate field needed.
- Keep `.strict()` so `options`, `answer`, `solutionCmd`, and other MCQ/walkthrough payloads are rejected.

### 5.3 Linux: RHCSA/RHCE-grade standard
Linux is the flagship. Three full exams, each:
- 180 minutes, 300 points, 70% pass, 6–8 milestones.
- Broken-state setup + end-state checks; no hints.
- Coverage across the 10 RHCSA/RHCE domains:
  1. Essential tools and file operations
  2. Shell scripting and automation
  3. Operating running systems (boot targets, services, logs)
  4. Local storage (partitions, LVM, loop devices)
  5. File systems (XFS/ext4, mount, fstab, UUID, resize)
  6. Deploy/configure/maintain systems (systemd units, timers, repos)
  7. Networking (ip, NetworkManager, routes, DNS, firewalld)
  8. Users, groups, permissions, sudo
  9. Security (SELinux, SSH hardening, firewalld)
  10. Containers (Podman, rootless, systemd integration)

**Exam set:**
- **L-EXAM-01 Core Admin** — storage/LVM, filesystems, users/permissions, systemd services, timers, archive/find.
- **L-EXAM-02 Network & Security** — netns/veth routing, ss/curl diagnosis, SSH hardening, firewalld, SELinux contexts.
- **L-EXAM-03 Boot, Automation & Containers** — GRUB/systemd rescue, shell automation, Podman rootless, persistent storage for containers.

**Objective matrix:** create `src/curriculum/linux-objectives.json` mapping each domain → chapter codes → lab IDs → exam gate IDs. Validator hard-fails if any domain has no lab or no exam gate. This is how "at least RHCSA/RHCE level" stays honest.

Migrate `src/data/mockExams.ts` into `src/courses/linux-book/exams.json`:
- `exam.setupCmd` = concatenation of the old task setups.
- `milestone.setupCmd` = `true` when the task is staged by the exam-level `setupCmd` (preferred); otherwise the task's independent setup.
- `milestone.verifyCmd` = the old per-task grade command.
- `milestone.gates` = `{ kind: "contains", value: "PASS: <task-id>" }` plus at least one negative gate.
- Drop `solutionCmd` entirely. The old `ExamsPage` solution reveal is removed.

### 5.4 Other courses: hands-on priority
≥3 exams per course, 60–120 minutes, 100 points, 4–6 milestones, ≥2 gates per milestone. At least 70% of points must require **state changes** to a running repo/system/cluster; analysis-only tasks are allowed but must still produce terminal evidence.

Canonical exam themes (reuse and deepen existing `exams.json` scenarios):
| Course | Exam themes |
|---|---|
| Git | Reflog recovery & audit-safe rollback; conflict resolution + secret-blocking hook; history hygiene + signed release tag |
| Docker | Broken multi-stage build & root container; port/read-only/healthcheck repair; Compose stack + image pinning + rootless Podman |
| CI/CD | Broken workflow graph; static AWS keys → OIDC; vulnerability gate + artifact promotion/rollback |
| AWS | S3 public exposure + least-privilege IAM; VPC default route + SG narrowing; backup lifecycle + cost tags (LocalStack) |
| IaC | Remote locked backend + drift reconciliation; module pinning + variable validation; secret leak + policy gate |
| K8s | CrashLoopBackOff → Ready; Service selector + default-deny NetworkPolicy; cluster-admin removal + restricted PSS |
| SRE | SLO burn-rate alert repair; SLO target + noisy-alert elimination; incident timeline + blameless action items |
| Go | Data race + goroutine leak; nil map + error wrapping; HTTP timeouts + graceful shutdown |
| Capstone | CAP.1–CAP.4 role gauntlets; CAP.5 cross-course cold-fix |

### 5.5 Wiring and UI
- `ExamsPage` must list all course exams and render `PracticalExamEngine`, not the legacy `MockExam` task list.
- `CoursePage`'s **Mock Exam** tab must render the course's `exams.json` exams via `PracticalExamEngine`.
- `PracticalExamEngine` gains: timer (start/pause/submit), per-milestone points, score panel, chapter/level/role badges, and progress persistence.
- Remove `MockExam`, `ExamTask`, `MOCK_EXAMS`, and solution-reveal UI after Linux migration.
- Exam setup/cleanup are copy-only; never auto-run in the browser.
- Show the broken-state description and safety note in Burmese; keep ticket objectives concise and role-authentic.

### 5.6 Exam safety
- Same safety rules as labs (§4.3). Exams are more dangerous because they chain tasks; isolate harder.
- Linux: loop devices only; no real disks; no host fstab/systemd writes.
- AWS: LocalStack/sandbox only; no production credentials; no destructive account-wide calls.
- K8s: local cluster only; no shared namespaces.
- Every exam must have a cleanup that removes temporary users, groups, units, mounts, loop devices, containers, namespaces, and files.

---

## 6. Book-Order Normalization Protocol

Use this whenever a course's current modules do not match the book, or when the book's order is not the best teaching order.

### 6.1 Extract the TOC first
- PDF: `python3` + PyMuPDF (`fitz`) or `pypdf`; record level-1/level-2 headings and page numbers.
- EPUB: unzip and parse `toc.ncx` (namespace `http://www.daisy.org/z3986/2005/ncx/`).
- Markdown: headings (`##`, `###`).
- Repos: `README`/TOC files.
- Record the TOC in the manifest (`chapters`) and in the chapter's `bookSections`.

### 6.2 Compare and map
For every current module, write down:
- Which book chapter(s) it actually covers.
- Which book chapters it skips.
- Which content is track-only (not in the book).
- Which concepts are prerequisites inverted.

Then:
1. **Default:** restore book order (`bookOrder = courseOrder`).
2. **If reordering:** set `bookOrder` and `courseOrder` explicitly, add `orderRationaleMy` (≥2 sentences), and ensure `prerequisiteCodes` are satisfied.
3. **Never drop a core chapter.** If a chapter is out of scope, mark it `supplementary: true` and place it after core; explain why.
4. **Never let levels regress.** An Advanced chapter cannot appear before an Intermediate one.
5. **Keep existing valid content.** Migration is refactor + deepen, not delete-and-rewrite. Move useful explanations, labs, scenes, and exam scenarios into the correct chapter, then fill gaps.
6. **Update every reference:** `sectionRefs`, `conceptIds`, `courseGlossary` section refs, lab filters, quiz filters, exam `chapterRefs`, scene registry.

### 6.3 Multiple books per course
- One **primary book** per course. Other sources are `supplementarySources`.
- Supplementary content appears as `<BeyondBook>` callouts/labs, never as fake book chapters.
- If a role-critical topic is missing from the primary book (e.g., Docker Compose, GitOps/ArgoCD, Prometheus), add a **BeyondBook applied lab** or an **orientation module** — never claim it is a book chapter.
- Cite the supplementary source (book/URL) in the chapter's references.

### 6.4 Orientation modules
Allowed only at the start of a course, only when the primary book assumes prior tooling:
- `L.0` Preface (Linux orientation)
- `D.0` Container Quick Start (Docker/Podman)
- `GO.0` Go roadmap
They are Beginner, `kind: "orientation"`, and must still have explanation + labs + quiz.

### 6.5 Copyright and citation
- Local PDFs/EPUBs/Go book are gitignored; never commit them.
- Paraphrase in Burmese; short quotes (<25 words) only with citation.
- Cite as: `(*How Linux Works*, 3rd Ed., §4.2, p. 101)` or `(Pro Git, 2nd Ed., Ch. 7)`.
- Do not fabricate page numbers or section numbers. If unsure, cite the chapter only.
- If the book's claim is contested or outdated, keep the book's model and add a `<BeyondBook>` note with current practice.

---

## 7. Design System Freeze (Keep the Good Things)

### 7.1 Invariants — do not change
- **Palette/tokens:** `src/styles/tokens.css` (light `#faf8f4` / dark `#111214`), flat surfaces, zero box-shadow on page UI.
- **Layout:** header prompt (`kio@rocky-lab:~/linuxtro$`), collapsible left sidebar, main container, section index labels, meta strip, chapter tabs (`Read & Visuals`, `Labs`, `Quiz`, `Mock Exam`), footer.
- **Typography:** Noto Sans Myanmar for Burmese, monospace for commands/labels, restrained type scale.
- **Components:** `Warning`, `BeyondBook`, `SectionRef`, `TermTooltip`, `CourseTermsBar`, `DiagramStage`, `StepPlayer`, `LabRunner`, `QuizEngine`, `PracticalExamEngine`.
- **Visualization:** custom `DiagramStage` SVG blocks, horizontal step rail, minimal controls; 3D lazy-loaded with 2D fallback and mobile auto-downgrade.
- **Motion:** respect `prefers-reduced-motion`; no decorative animation.
- **Responsive:** sidebar auto-hides into a drawer at `<=1080px`; mobile collapse and Escape close behavior stay.
- **Routing/build:** HashRouter, static Cloudflare Pages, `base: "/"`.

### 7.2 Technical-vocabulary highlighting (product invariant)
This is a signature feature and must not be removed or downgraded:
- Every chapter must highlight technical terms with **Burmese meanings** via `<TermTooltip>` / `CourseRichText` auto-injection.
- `TermTooltip` must remain hover/focus/tap accessible; `aria-expanded`/`aria-describedby`; Escape closes; clicking outside closes.
- Never inject tooltips inside backtick code spans (commands, flags, paths).
- Every new term must be added to `src/courses/courseGlossary.ts` with `term`, `meaningMy`, `sectionRef`; and the concept should be added to `src/courses/concepts.ts` where quizzed.
- Each chapter shows a **Key Terms** strip (`CourseTermsBar`) with 5–12 terms.
- `meaningMy` must be a real Burmese explanation, not a translation of the term or an English definition.
- Do not over-tooltip common words; focus on terms a beginner cannot infer.

### 7.3 Forbidden changes
- No Tailwind, component library, CSS-in-JS framework, or new UI dependency.
- No gradients, glassmorphism, heavy shadows, oversized rounded cards, or thick left-border callouts.
- No removing the sidebar, header prompt, chapter tabs, or TermTooltip.
- No changing the palette or type scale "for a fresh look".
- No 3D scene without a 2D fallback and a `descriptionMy`.
- No hiding content behind hover-only interactions on mobile.

### 7.4 Accessibility
- Keyboard reachable tabs, tooltips, lab inputs, and exam gates.
- Visible focus states.
- `aria-label`s on regions and icon buttons.
- Color is never the only signal for pass/fail; use text/icons.
- Reduced-motion users get the static final frame or a 2D fallback.

---

## 8. Engineering Architecture (Target)

### 8.1 New schema: `src/schema/curriculum.ts`
Implement Zod schemas (Node-safe, no DOM imports):
- `Role = "linux-sysadmin" | "devops" | "cloud" | "sre"`
- `CourseLevel = "Beginner" | "Intermediate" | "Advanced"`
- `BookRef { title, edition, author, localPath, kind, chapterCount }`
- `ChapterKind = "book-chapter" | "orientation" | "appendix" | "capstone"`
- `ChapterEntry { code, kind, bookChapter, bookOrder, courseOrder, level, titleEn, titleMy, dir, bookSections, roleTags, learningOutcomesMy, prerequisites, estimatedMinutes, supplementary, orderRationaleMy, depthExceptionMy }`
- `LevelBand { level, from, to, outcomeMy }`
- `CourseManifest { schemaVersion: 4, id, number, slug, titleEn, titleMy, primaryBook, supplementarySources, roles, levelBands, chapters, examsFile, examStandard, status }`
- `CourseStatus = "legacy" | "migrated"`

Export from `src/schema/index.ts`.

### 8.2 Manifests: `src/curriculum/*.json`
Create one manifest per course (`linux.json`, `git.json`, … `capstone.json`). They are the **single source of truth** for:
- book metadata, chapter order, levels, role tags;
- content/labs/quiz locations;
- exam file and exam standard;
- migration status.

No hand-maintained module arrays in `*Course.tsx` after a course is migrated.

### 8.3 Registry
- Use Vite `import.meta.glob` for MDX (`{ eager: false }`) and JSON (`{ eager: true }`) keyed by manifest `dir`.
- Linux content glob points at `src/chapters/**/content.mdx`; course content glob points at `src/courses/**/content.mdx`.
- `src/courses/index.ts` derives `COURSE_TRACKS` from manifests instead of hand-importing every module.
- Keep a Node-safe path for validation scripts: read JSON files directly; do not import `import.meta.glob` in Node.
- Do not use a runtime fetch for content; this is a static site.

### 8.4 Pages and UI
- `HomePage`: replace the Linux-only hero with a **role path selector** (four cards) + course grid (10 courses) + link to Linux chapter index. Keep the same visual language (`section`, `spec-row`, `pill`).
- `CoursePage`: show `primaryBook`, chapter `x / n`, level, role tags; tabs stay the same. Use manifest chapter entries; remove `activeMod.level ?? "STUDY MODULE"` fallback.
- `ChapterPage` (Linux): add level/book chapter/role badges and Key Terms; keep existing prose/labs/quiz layout.
- `ExamsPage`: role/course filter + `PracticalExamEngine`; remove legacy solution reveal.
- Add a small **course TOC** view showing B/I/A bands and chapter completion. Reuse `spec-list`.
- Do not redesign; add only the minimum UI needed for book/level/role transparency.

### 8.5 Progress and gating
Extend `progressStore` (Zustand + localStorage) with:
```
chapters: Record<string, { read: boolean; labsPassed: string[]; quizScore: number; completedAt?: string }>
exams: Record<string, { startedAt?: string; submittedAt?: string; score: number; passed: boolean }>
```
Rules:
- Chapter complete = explanation marked read + all lab gates passed + quiz ≥80%.
- Level badge unlocked = all chapters in that band complete.
- Exam unlocked = all labs in `exam.chapterRefs` passed (or a documented subset for comprehensive exams).
- Preserve existing progress via a versioned migration; never wipe learner data.

### 8.6 Validation
Extend `scripts/validate-content.ts` and add `scripts/audit-curriculum.ts`:
- Manifest schema, unique codes, contiguous `courseOrder`, unique `bookOrder`, core chapter count matches book, no missing core chapters.
- Level monotonicity and level-band boundaries.
- For `migrated` courses only: word/section floors; lab/quiz floors; gate/trace/cleanup presence; `capturedOn` not fake; quiz types/distractors/concepts; exam count/milestones/gates/points/coverage; `chapterRefs` valid; no MCQ/solution fields.
- For `legacy` courses: schema/safety only; print TODOs and a migration count. Do not hard-fail on depth yet.
- Vocabulary: ≥3 explicit `<TermTooltip>` or glossary hits per migrated chapter; `meaningMy` non-empty; no tooltips inside code spans (heuristic).
- Linux objectives: all 10 RHCSA/RHCE domains mapped to ≥1 lab and ≥1 exam gate.
- Wire `npm run content:audit` into `test:content` with the same legacy/migrated behavior.
- Keep the existing command-safety rules (R5) and add exam-specific safety checks.

### 8.7 Tests
- Schema tests for manifests, levels, exam gates (including `state`/`config`).
- Audit tests with fixtures: thin chapter fails, missing lab fails, level regression fails, missing exam fails, legacy course warns.
- UI tests: CoursePage renders book chapter/level; ExamsPage/CoursePage use `PracticalExamEngine`; TermTooltip still opens; home role paths render.
- Regression: all existing tests pass; `npm run build` succeeds.

### 8.8 Legacy removal
After all courses are `migrated`:
- Delete `src/data/mockExams.ts`, `MockExam`/`ExamTask` types, `MOCK_EXAMS`, and the legacy exam UI.
- Delete per-course `*Course.tsx` module arrays; keep only manifest-driven registry code.
- Remove `Courses 02–10` track labels from nav/copy; replace with book/chapter labels.
- Keep `preview.html` as a design reference, not a runtime dependency.

---

## 9. Execution Plan

Do the phases in order. Each phase ends with a green `typecheck`, `test:content`, `test`, and `build`, then a commit.

| Phase | Scope | Exit criteria | Example commit |
|---|---|---|---|
| **0** | Architecture scaffold: `curriculum.ts`, 10 manifests (`status: "legacy"`), registry, audit script, exam engine wiring, progress schema | App builds from manifests; legacy courses still work; audit prints the migration TODO list | `feat(curriculum): add book-first manifest schema and registry` |
| **1** | Linux: levels/book metadata, fill thin chapters (L.0, L.10, L.12, L.13, L.14, L.15, L.16, L.17), migrate `mockExams.ts` → `exams.json`, wire `PracticalExamEngine`, add `linux-objectives.json` | Linux `migrated`; 3 RHCSA/RHCE exams ≥6 milestones; all 10 domains covered; audit green | `feat(linux): migrate to book-chapter levels and rhcsa practical exams` |
| **2** | Git: 10 chapters + optional appendices, re-map existing 8 modules, add labs/quizzes, 3 exams | Git `migrated`; 10 core chapters; 3 exams ≥3 milestones; audit green | `feat(git): convert track modules to pro git chapter order` |
| **3** | Docker: D.0 + 16 chapters, Compose/rootless applied labs, 3 exams | Docker `migrated`; 17 modules; audit green | `feat(docker): rebuild course around container security chapters` |
| **4** | CI/CD: 20 chapters, pipeline labs, 3 exams | CI/CD `migrated`; 20 modules; audit green | `feat(cicd): rebuild course around 20 pipeline chapters` |
| **5** | IaC: 10 chapters, Terraform labs, 3 exams | IaC `migrated`; 10 modules; audit green | `feat(iac): rebuild course around terraform up and running chapters` |
| **6** | K8s: 16 chapters, kind/k3s labs, 3 exams | K8s `migrated`; 16 modules; audit green | `feat(k8s): rebuild course around kubernetes up and running chapters` |
| **7** | AWS: 16 chapters, LocalStack labs, 3 exams | AWS `migrated`; 16 modules; audit green | `feat(aws): rebuild course around saa-c03 chapter order` |
| **8** | SRE: 18 chapters, applied SRE labs, 3 exams | SRE `migrated`; 18 modules; audit green | `feat(sre): rebuild course around becoming sre chapters` |
| **9** | Go: align 20 modules, add labs/quizzes, 3 exams | Go `migrated`; 20 modules; audit green | `feat(go): add chapter labs, quizzes, and practical exams` |
| **10** | Capstone: CAP.1–CAP.5 role gauntlets, 4 role exams + final | Capstone `migrated`; role paths end-to-end; audit green | `feat(capstone): replace milestones with role certification gauntlets` |
| **11** | Role paths, home page, progress badges, docs/README, final QA | All 10 `migrated`; all tests/build green; no legacy exam code | `feat(ux): expose role paths and book progress` |

**Pilot rule:** Git (Phase 2) is the pilot for the whole content pipeline. Do not mass-migrate other courses until Git passes audit, typecheck, tests, build, and a manual design review. Fix the process in Git first, then repeat.

**Parallelism rule:** independent chapters may be drafted in parallel by subagents, but the lead agent must:
1. give every subagent the same chapter contract, book chapter, and style examples;
2. review every diff for book fidelity, Burmese quality, tooltip accuracy, and safety;
3. run validation and tests before committing.
Never let parallel agents edit the same manifest or the same course index concurrently.

---

## 10. Definition of Done

### 10.1 Commands
```bash
npm ci
npm run typecheck
npm run test:content      # includes scripts/audit-curriculum.ts
npm test
npm run build
```

### 10.2 Course-level DoD (for `migrated`)
- [ ] All core book chapters present, in book order, with codes/levels.
- [ ] Every chapter meets §4 floors and has explanation + labs + quiz.
- [ ] ≥3 practical exams, ≥3 milestones each (Linux ≥6), ≥2 gates/milestone.
- [ ] Exams wired into `CoursePage` and `ExamsPage` via `PracticalExamEngine`.
- [ ] No MCQ/solution fields anywhere in exam data or UI.
- [ ] All exam `chapterRefs` valid; union covers ≥80% of core chapters and all level bands.
- [ ] Linux: all 10 RHCSA/RHCE domains have a lab and an exam gate.
- [ ] `courseGlossary.ts` covers the course's key terms; `concepts.ts` covers quiz concepts.
- [ ] No legacy track modules or `mockExam` fields remain for this course.
- [ ] `status: "migrated"` in the manifest.

### 10.3 Design regression checks
- [ ] No palette/token changes.
- [ ] No new UI dependency.
- [ ] TermTooltip works by hover, focus, tap; Escape closes.
- [ ] No tooltips inside code spans.
- [ ] Sidebar/tabs/header behave as before at desktop/tablet/mobile.
- [ ] 3D scenes lazy-load and fall back to 2D; reduced-motion respected.
- [ ] No box-shadow/gradient/thick-left-border regressions.

### 10.4 Honesty checks
- [ ] Every lab `capturedOn` is real or labeled simulated.
- [ ] Every book claim has a section/chapter citation.
- [ ] No fabricated command output, no fake exam pass, no invented TOC section.
- [ ] Copyrighted PDFs/EPUBs are not staged.

---

## 11. Agent Operating Rules

### 11.1 Before editing
1. Read this file, especially §3 for the course's chapter map.
2. Read the book's TOC and the specific chapter/section from the local source.
3. Read the current chapter's `content.mdx`, `labs.json`, `quiz.json`, `meta.json`, and traces.
4. Check `git status`; do not disturb unrelated untracked files (books, zips, generated exams).
5. Pick one chapter and one logical change.

### 11.2 While editing
- Make **minimal, targeted diffs**. Do not rewrite unchanged `.mdx`/`.tsx` sections.
- Keep technical terms in English; write explanations, hints, and quiz reasoning in Burmese.
- Add `<TermTooltip>` meanings for new terms; update `courseGlossary.ts` and `concepts.ts`.
- Keep the design system (§7). Reuse existing classes/components.
- Do not add dependencies unless a maintainer explicitly approves.
- Do not change unrelated course content in the same commit.

### 11.3 Before committing
Run:
```bash
npm run typecheck
npm run test:content
npm test
```
If any command fails, fix the schema/type/content error first. Do not commit red.

Stage explicit paths:
```bash
git add AGENTS.md src/curriculum/git.json src/courses/git-book/m01 ...
```
**Do not use `git add .`** when the workspace contains untracked books, zips, or unrelated generated exams.

Commit with Conventional Commits:
```
feat(git): author G.1 explanation, labs, and quiz
refactor(git): replace track modules with book chapter order
feat(exam): wire practical exams into course pages
docs(agents): define book-first curriculum architecture v4
```
Do not ask for permission to commit. If tests pass, commit immediately so the user can roll back a single chapter.

### 11.4 When requirements conflict
Priority order:
1. Explicit user instruction.
2. This AGENTS.md contract.
3. The book's content/order.
4. Existing working code/design.
5. Convenience.

If the book and this contract conflict, record the issue and ask the user only if it changes the curriculum shape (e.g., dropping a chapter). For local content decisions, choose book fidelity + role utility and document it in the commit body.

### 11.5 Blockers
If a lab cannot be verified on the target environment:
- Keep it `simulatedFallback: true` with a clear `capturedOn` note and safety rationale.
- Do not fake real output.
- Add a TODO in the chapter's `depthExceptionMy` and a note in the commit body.
- Continue with the next chapter; do not stall the whole course.

### 11.6 Safety and environment
- Work only in the disposable Rocky Linux 9/10 VM or local tool sandbox.
- Never run destructive storage commands against real devices.
- Never use live AWS credentials in labs/exams.
- Never commit PDFs, EPUBs, `source/`, `.env`, private keys, or generated secrets.
- A wider file sandbox does **not** relax lab safety rules.

---

## 12. Quick Reference

### Course prefixes
| Prefix | Course |
|---|---|
| `L` | Linux (How Linux Works) |
| `G` | Git (Pro Git) |
| `D` | Docker/Podman (Container Security) |
| `CI` | CI/CD (Continuous Delivery Pipelines) |
| `A` | AWS (SAA-C03 Cert Guide) |
| `TF` | Terraform (Terraform: Up & Running) |
| `K` | Kubernetes (K8s Up and Running) |
| `S` | SRE (Becoming SRE) |
| `GO` | Go |
| `CAP` | Capstone |

### Level floors (book chapters)
| Level | Explanation words | H3 sections | Labs / steps | Quizzes |
|---|---|---|---|---|
| Beginner | 1,500 | 5 | 2 / 4 | 5 |
| Intermediate | 2,000 | 6 | 2 / 5 | 6 |
| Advanced | 2,500 | 7 | 3 / 7 | 8 |
| Orientation | 1,000 | 3 | 1 / 2 | 3 |
| Linux numbered chapter | level floor (min 1,500) | level floor (min 5) | 6 / 8 | 8 |
| Capstone | 2,000 | 5 | 3 / 9 | 6 |

### The one-sentence contract
**Every course is its book, in book order; every chapter has a deep Burmese explanation, gated hands-on labs, a diagnostic quiz, and every course ends in unguided performance-based exams — with the current design and TermTooltip vocabulary UX preserved.**
