# Curriculum Map (v4 reference)

> Detailed reference for book mapping, chapter order, levels, roles, and course prefixes.
> The compact operating contract is `AGENTS.md`. Read only the section you need.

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
