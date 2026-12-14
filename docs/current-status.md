# Current Status & Handoff

> Read this at the start of a chapter session instead of replaying the full conversation.

## Migration status

| Course | Status | Chapters | Exams |
|---|---|---|---|
| Linux | **migrated** | 18/18 | 3 × 6 milestones, 300 pts |
| Git | **legacy — in progress** | G.1–G.7 done; G.8 next; G.9–G.10 pending | 3 exams still 2 milestones |
| Docker, CI/CD, AWS, IaC, K8s, SRE, Go, Capstone | **legacy** | not migrated | 2-milestone exams |

## Recent Git work

- G.1 Getting Started — ✅ commit `ef00c71`
- G.2 Git Basics — ✅ commit `33c417b`
- G.3 Branching — ✅ commit `44f9c71`
- G.4 Git on the Server — ✅ commit `1a195d2`
- G.5 Distributed Git — ✅ commit `e10afda`
- G.6 GitHub — ✅ commit `e17fb56`
- G.7 Git Tools — ✅ 2,503 words, 13 H3, 3 labs / 7 steps, 8 quizzes
- GFM tables fixed — commits `9b935ef`, `ea26975`
- Git install/identity preflight (`G.1.0`, `LG.0`) — commit `3aa94d3`

## Next step

**G.8 — Customizing Git** — Advanced floor: 2,500 words, 7 H3, 3 labs / 7 steps, 8 quizzes.
Then G.9–G.10, then rebuild the three Git exams to ≥3 milestones, then flip Git to `migrated`.

## Open issues

- Git exams are still 2-milestone legacy files (`src/courses/git-book/exams.json`).
- G.9/G.10 directories do not exist yet.
- Do not touch migrated Linux content without a separate task.

## Validation commands

```bash
npm run typecheck
npm run content:audit -- --chapter G.8   # compact 1-chapter check (or --course git)
npm test
npm run build
```

Use the **targeted** audit per chapter (`--chapter <CODE>`) and workspace skills (`.agents/skills/course-blueprint`, `write-chapter`, `cold-review`); run the full audit only at a course boundary.
