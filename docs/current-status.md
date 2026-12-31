# Current Status & Handoff

> Read this at the start of a chapter session instead of replaying the full conversation.

## Migration status

| Course | Status | Chapters | Exams |
|---|---|---|---|
| Linux | **migrated** | 18/18 | 3 × 6 milestones, 300 pts |
| Git | **migrated** | 10/10 (G.1–G.10) | 3 × 3 milestones, 100 pts each (100% English, 10/10 chapters) |
| Docker | **migrated** | 17/17 (D.0–D.16) | 3 × 3 milestones, 100 pts each (100% English, 17/17 chapters) |
| CI/CD | **migrated** | 20/20 (CI.1–CI.20) | 3 × 3 milestones, 100 pts each (100% English, 20/20 chapters) |
| AWS | **migrated** | 16/16 (A.1–A.16) | 3 × 3 milestones, 100 pts each (100% English, 16/16 chapters) |
| IaC, K8s, SRE, Go, Capstone | **legacy** | not migrated | 2-milestone exams |

## Recent Linux cold-review work

- L.9 Understanding Your Network and Its Configuration — ✅ cold-review & hardened `5b68421`; 2-part practical labs upgraded `ac5c658` (4,994 words, 27 H3, 11 tooltips, 12 labs / 16 steps: Part 1 `L9.10`, Part 2 `L9.11`–`L9.12`, 27 quizzes)
- L.10 Network Applications and Services — ✅ cold-review & hardened `b37d652`; 2-part practical labs upgraded `01133b6` (4,263 words, 13 H3, 6 tooltips, 11 labs / 15 steps: Part 1 `L10.9`, Part 2 `L10.10`–`L10.11`, 14 quizzes)
- L.11 Introduction to Shell Scripts — ✅ cold-review & hardened `adfe84a`; 2-part practical labs upgraded `0b338ed` (3,979 words, 26 H3, 9 tooltips, 12 labs / 15 steps: Part 1 `L11.10`, Part 2 `L11.11`–`L11.12`, 26 quizzes)
- L.12 Network File Transfer and Sharing — ✅ cold-review & hardened `cb6a963` (3,858 words, 24 H3, 9 tooltips, 11 labs / 14 steps, 23 quizzes)
- L.13 User Environments — ✅ cold-review & hardened `eac253d` (3,716 words, 10 H3, 6 tooltips, 11 labs / 14 steps, 16 quizzes)
- L.14 A Brief Survey of the Linux Desktop and Printing — ✅ cold-review & hardened `f7ab971` (4,780 words, 21 H3, 11 tooltips, 9 labs / 14 steps, 14 quizzes)
- L.15 Development Tools — ✅ cold-review & hardened `5e79499` (4,707 words, 16 H3, 8 tooltips, 10 labs / 14 steps: Part 1 `L15.8`, Part 2 `L15.9`–`L15.10`, 14 quizzes)
- L.16 Introduction to Compiling Software from C Source Code — ✅ cold-review & hardened `1a01edf` (3,307 words, 13 H3, 5 tooltips, 9 labs / 14 steps: Part 1 `L16.7`, Part 2 `L16.8`–`L16.9`, 12 quizzes)
- L.17 Virtualization — ✅ cold-review & hardened `fb4d480` (5,187 words, 9 H3, 8 tooltips, 10 labs / 14 steps: Part 1 `L17.8`, Part 2 `L17.9`–`L17.10`, 14 quizzes)

## Recent Git work

- G.1 Getting Started — ✅ commit `ef00c71` (cold-review & hardened `0b7bbbd`)
- G.2 Git Basics — ✅ commit `33c417b` (cold-review & hardened `16b9c85`: 2,792 words, 13 H3, 8 tooltips, 3 labs / 6 steps, 7 quizzes)
- G.3 Branching — ✅ commit `44f9c71` (cold-review & hardened `83092f7`: 1,711 words, 11 H3, 8 tooltips, 3 labs / 7 steps, 7 quizzes)
- G.4 Git on the Server — ✅ commit `1a195d2` (cold-review & hardened `22e7bee`: 2,737 words, 13 H3, 7 tooltips, 2 labs / 6 steps, 8 quizzes)
- G.5 Distributed Git — ✅ commit `e10afda` (cold-review & hardened `0cc75ea`: 2,283 words, 13 H3, 9 tooltips, 3 labs / 6 steps, 8 quizzes)
- G.6 GitHub — ✅ commit `e17fb56` (cold-review & hardened `d0bcc7d`: 2,072 words, 9 H3, 9 tooltips, 3 labs / 6 steps, 7 quizzes)
- G.7 Git Tools — ✅ commit `239a20a` (cold-review & hardened `71675a1`: 3,198 words, 14 H3, 13 tooltips, 3 labs / 6 steps, 10 quizzes)
- G.8 Customizing Git — ✅ commit `52027dc` (2,948 words, 7 H3, 8 tooltips, 3 labs / 8 steps, 9 quizzes)
- G.9 Git and Other Systems — ✅ commit `12420f4` (3,164 words, 9 H3, 14 tooltips, 3 labs / 8 steps, 9 quizzes)
- G.10 Git Internals — ✅ commit `53fa682` (3,783 words, 13 H3, 15 tooltips, 4 labs / 10 steps, 10 quizzes)
- GFM tables fixed — commits `9b935ef`, `ea26975`
- Git install/identity preflight (`G.1.0`, `LG.0`) — commit `3aa94d3`
- Git interactive 2D renovation (`G.1`–`G.10`): added `<TryAlong>` live practice repo walkthroughs starting from `G.1.0` setup + 34 custom 2D step-by-step `<GitDiagram>` SVG illustrations (no 3D) across all 10 chapters, replacing empty `DiagramStage` shells.

## Recent Docker work

- Blueprint & manifest (`D.0`–`D.16`, *Container Security* 2nd Ed.) — commit `0e90ae2`
- D.0 Container Lab Orientation & Core Docker/Podman CLI — ✅ commit `a4deda8` (1,906 words, 7 H3, 8 tooltips, 3 labs / 6 steps, 6 quizzes; wired into `dockerCourse.tsx` + 13 concepts registered in `concepts.ts`)
- D.1 Container Security Threats — ✅ commit `3365c65` (3,197 words, 7 H3, 9 tooltips, 3 labs / 6 steps, 7 quizzes)
- D.2 Linux System Calls, Permissions, and Capabilities — ✅ commit `f05734f` (2,293 words, 6 H3, 7 tooltips, 3 labs / 6 steps, 6 quizzes)
- D.3 Control Groups — ✅ commit `f59f4fa` (2,493 words, 6 H3, 6 tooltips, 3 labs / 6 steps, 7 quizzes; 13 concepts for D.3–D.5 registered in `concepts.ts`)
- D.4 Container Isolation — ✅ commit `707d5c4` (2,899 words, 8 H3, 9 tooltips, 3 labs / 6 steps, 7 quizzes)
- D.5 Virtual Machines — ✅ commit `867ea96` (2,726 words, 6 H3, 7 tooltips, 3 labs / 6 steps, 6 quizzes)
- D.6 Container Images — ✅ commit `842b902` (2,756 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 8 quizzes; 14 concepts for D.6–D.8 registered in `concepts.ts`)
- D.7 Supply Chain Security — ✅ commit `1551b4b` (2,824 words, 8 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes)
- D.8 Software Vulnerabilities in Images — ✅ commit `52591ed` (3,410 words, 7 H3, 8 tooltips, 3 labs / 6 steps, 8 quizzes)
- D.9 Infrastructure as Code, Compose & GitOps — ✅ commit `2d6bcb6` (3,349 words, 7 H3, 8 tooltips, 3 labs / 6 steps, 7 quizzes; 16 concepts for D.9–D.11 registered in `concepts.ts`)
- D.10 Strengthening Container Isolation — ✅ commit `b8937b7` (3,436 words, 7 H3, 10 tooltips, 3 labs / 6 steps, 8 quizzes)
- D.11 Breaking Container Isolation — ✅ commit `231e742` (3,068 words, 7 H3, 8 tooltips, 3 labs / 6 steps, 8 quizzes; `m09`–`m11` wired into `dockerCourse.tsx`)
- D.12 Container Network Security — ✅ commit `3c0158e` (3,231 words, 7 H3, 6 tooltips, 3 labs / 8 steps, 8 quizzes; 16 concepts for D.12–D.14 registered in `concepts.ts`)
- D.13 Securely Connecting Components — ✅ commit `14d1bdf` (3,512 words, 8 H3, 8 tooltips, 3 labs / 8 steps, 9 quizzes)
- D.14 Passing Secrets to Containers — ✅ commit `72ed6cb` (4,029 words, 8 H3, 8 tooltips, 3 labs / 8 steps, 10 quizzes; `m12`–`m14` wired into `dockerCourse.tsx`)
- D.15 Container Runtime Protection — ✅ commit `9538a80` (3,628 words, 9 H3, 5 tooltips, 3 labs / 8 steps, 12 quizzes; 9 concepts for D.15–D.16 registered in `concepts.ts`)
- D.16 Containers and the OWASP Top 10 — ✅ commit `adfda19` (4,093 words, 8 H3, 6 tooltips, 3 labs / 8 steps, 10 quizzes; `m15`–`m16` wired into `dockerCourse.tsx`)
- Docker interactive 2D renovation (`D.0`–`D.16`): added live runtime setup + `<TryAlong>` hands-on command walkthroughs across all 17 chapters + 22 custom 2D step-by-step `<DockerDiagram>` SVG illustrations (no 3D), replacing empty `DiagramStage` shells.

## Recent CI/CD work

- Blueprint & manifest (`CI.1`–`CI.20`, *Continuous Delivery Pipelines* 1st Ed. + SLSA 1.2) — commit `52cb160`
- CI.1 Introduction to Continuous Delivery — ✅ commit `2e72e8a` (1,817 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes; 16 concepts for CI.1–CI.4 registered in `concepts.ts`)
- CI.2 What is a Deployment Pipeline? — ✅ commit `5310e7a` (2,282 words, 6 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes)
- CI.3 How to Build a Deployment Pipeline — ✅ commit `ec2e88b` (2,760 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 8 quizzes)
- CI.4 Test Driven Development — ✅ commit `a9bf036` (2,253 words, 6 H3, 6 tooltips, 3 labs / 6 steps, 6 quizzes)
- CI.5 Automate Nearly Everything — ✅ commit `1f0fde6` (2,018 words, 7 H3, 6 tooltips, 3 labs / 6 steps, 6 quizzes; 13 concepts for CI.5–CI.7 registered in `concepts.ts`)
- CI.6 Version Control — ✅ commit `45a31f1` (2,002 words, 6 H3, 8 tooltips, 2 labs / 6 steps, 6 quizzes)
- CI.7 The Development Environment — ✅ commit `48866ba` (1,996 words, 6 H3, 7 tooltips, 3 labs / 6 steps, 6 quizzes; `m07` wired into `cicdCourse.tsx`)
- CI.8 The Commit Cycle — ✅ commit `7669b7d` (2,700 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes; 18 concepts for CI.8–CI.11 registered in `concepts.ts`)
- CI.9 The Artifact Repository — ✅ commit `741a92a` (2,815 words, 7 H3, 8 tooltips, 3 labs / 6 steps, 7 quizzes)
- CI.10 The Acceptance Stage — ✅ commit `23a396f` (2,550 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes)
- CI.11 Manual Testing — ✅ commit `41db71e` (2,548 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes; `m08`–`m11` wired into `cicdCourse.tsx`)
- CI.12 Performance Testing — ✅ commit `12633b4` (2,636 words, 7 H3, 8 tooltips, 3 labs / 6 steps, 7 quizzes; 16 concepts for CI.12–CI.15 registered in `concepts.ts`)
- CI.13 Testing Non-Functional Requirements — ✅ commit `a6a0d01` (2,333 words, 7 H3, 8 tooltips, 3 labs / 6 steps, 7 quizzes)
- CI.14 Testing Data and Data Migration — ✅ commit `c154c94` (2,947 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes)
- CI.15 Release Into Production — ✅ commit `ac14cfc` (2,554 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes; `m12`–`m15` wired into `cicdCourse.tsx`)
- CI.16 Infrastructure As Code — ✅ commit `22ad890` (3,061 words, 8 H3, 8 tooltips, 3 labs / 8 steps, 9 quizzes; 24 concepts for CI.16–CI.20 registered in `concepts.ts`)
- CI.17 Regulation and Compliance — ✅ commit `315f803` (3,244 words, 8 H3, 6 tooltips, 3 labs / 8 steps, 9 quizzes)
- CI.18 Measuring Success — ✅ commit `5e0bc86` (2,885 words, 8 H3, 7 tooltips, 3 labs / 8 steps, 8 quizzes)
- CI.19 The LMAX Case Study — ✅ commit `2c4dc8b` (3,068 words, 9 H3, 8 tooltips, 3 labs / 8 steps, 10 quizzes)
- CI.20 The Role of the Deployment Pipeline — ✅ commit `0f35db8` (2,641 words, 9 H3, 7 tooltips, 3 labs / 8 steps, 10 quizzes; `m16`–`m20` wired into `cicdCourse.tsx`)
- CI/CD interactive 2D renovation (`CI.1`–`CI.20`): added Day-1 CI/CD workspace setup + `<TryAlong>` hands-on command walkthroughs across all 20 chapters + 20 custom 2D step-by-step `<CicdDiagram>` SVG illustrations (no 3D), replacing legacy `DiagramStage` shells.

## Recent AWS work

- Blueprint & manifest (`A.1`–`A.16`, *AWS SAA-C03 Cert Guide* + Well-Architected Framework) — commit `1c4f253`
- A.1 Understanding the Foundations of AWS Architecture — ✅ commit `751564f` (1,799 words, 6 H3, 5 tooltips, 3 labs / 6 steps, 6 quizzes; 14 concepts for A.1–A.4 registered in `concepts.ts`)
- A.2 The AWS Well-Architected Framework — ✅ commit `90e996f` (2,070 words, 6 H3, 5 tooltips, 3 labs / 6 steps, 6 quizzes)
- A.3 Designing Secure Access to AWS Resources — ✅ commit `2d68587` (1,682 words, 5 H3, 7 tooltips, 3 labs / 6 steps, 6 quizzes)
- A.4 Designing Secure Workloads and Applications — ✅ commit `35c8c82` (2,195 words, 6 H3, 7 tooltips, 3 labs / 6 steps, 6 quizzes)
- A.5–A.8 Data Security, Resilience, Multi-AZ HA/DR & Storage — ✅ commit `46ca13f`
- A.9 Designing High-Performing and Elastic Compute Solutions — ✅ commit `85ab2d6` (3,368 words, 7 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes; 12 concepts for A.9–A.11 registered in `concepts.ts`)
- A.10 Determining High-Performing Database Solutions — ✅ commit `9419caa` (3,385 words, 7 H3, 6 tooltips, 3 labs / 6 steps, 8 quizzes)
- A.11 High-Performing and Scalable Networking Architecture — ✅ commit `fb97cd1` (3,444 words, 6 H3, 7 tooltips, 3 labs / 6 steps, 7 quizzes)
- A.12 Designing Cost-Optimized Storage Solutions — ✅ commit `d22a23f` (3,210 words, 8 H3, 4 tooltips, 3 labs / 8 steps, 8 quizzes; `m11`–`m12` wired into `awsCourse.tsx`)
- A.13 Designing Cost-Effective Compute Solutions — ✅ commit `768076a` (3,811 words, 8 H3, 5 tooltips, 3 labs / 8 steps, 8 quizzes)
- A.14 Designing Cost-Effective Database Solutions — ✅ commit `d901882` (3,664 words, 8 H3, 6 tooltips, 3 labs / 8 steps, 8 quizzes; 3 concepts for A.14 registered in `concepts.ts`)
- A.15 Designing Cost-Effective Network Architectures — ✅ commit `cda343b` (3,334 words, 7 H3, 6 tooltips, 3 labs / 8 steps, 8 quizzes)
- A.16 Final Preparation & End-to-End Well-Architected Synthesis — ✅ commit `55772d4` (3,640 words, 8 H3, 5 tooltips, 3 labs / 8 steps, 8 quizzes; `m13`–`m16` wired into `awsCourse.tsx`)
- 3 English Practical Exams (`AWS-PEX-01`..`03`, 3 milestones × 100 pts, 16/16 chapters) + `src/curriculum/aws.json` flipped to **migrated**

## Next step

**06. Infrastructure as Code (Terraform)** — produce blueprint (`docs/blueprints/iac.md`), populate `src/curriculum/iac.json` chapters, then author in parallel batches with 2-Part Practical Labs and rebuild 3 English Practical Exams.

## Open issues

- Do not regress migrated courses (`linux`, `git`, `docker`, `cicd`, `aws`).
- Courses 06–10 (`iac`, `k8s`, `sre`, `go`, `capstone`) remain `legacy` pending migration one course at a time.

## Validation commands

```bash
npm run typecheck
npm run content:audit -- --course git      # compact course check (or --chapter <CODE>)
npm test
npm run build
```

Use the **targeted** audit per chapter (`--chapter <CODE>`) and workspace skills (`.agents/skills/course-blueprint`, `write-chapter`, `cold-review`); run the full audit only at a course boundary.
