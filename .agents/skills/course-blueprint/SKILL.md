---
name: course-blueprint
description: >-
  Audit a course's source book and produce a compact Beginner-to-Advanced
  blueprint (docs/blueprints/<course>.md) with modern corrections for outdated
  or incorrect book content before authoring chapters.
---

# Course Blueprint Skill (Task 0 — Run Once Per Course)

Use this skill in a **fresh conversation** before migrating a course (`git`, `docker`, `cicd`, `aws`, `iac`, `k8s`, `sre`, `go`, `capstone`).

## Token Budget Rules (Strict)

1. Read ONLY:
   - `docs/current-status.md`
   - The target course's section in `docs/curriculum.md` (use line ranges / `grep`, not the whole file)
   - `src/curriculum/<course>.json`
   - The source book's **TOC only** (Python `pypdf` outline / `toc.ncx` / directory listing — NEVER dump full book text).
2. Do NOT read other courses or existing chapter files outside the target course.

## Procedure

1. **Audit Book Order & Accuracy:**
   - Map every chapter to a strict **Beginner → Intermediate → Advanced** monotonic ramp (`AGENTS.md` §1 P2–P3).
   - If the book places advanced topics too early (e.g., security threats before basics), propose an explicit reorder with `orderRationaleMy` and `prerequisiteCodes`.
   - Flag **every outdated, deprecated, or wrong book section** (e.g., `apt` vs Rocky `dnf`, `git checkout` vs `git switch`/`restore`, legacy SVN chapters, deprecated Terraform syntax, static cloud keys vs OIDC) and specify the exact modern replacement.
2. **Write `docs/blueprints/<course>.md` (keep under 90 lines):**
   Include one compact Markdown table with columns:
   `Code | Level | Book Source Slice | Beginner Mental Model & Key Commands | Modern Corrections (Outdated Book Fixes)`
3. **Update Manifest Only If Needed:**
   - If chapter order or `orderRationaleMy` changed, update `src/curriculum/<course>.json` and run:
     `npm run content:audit -- --course <course>`
4. **Commit & Stop:**
   - Commit `docs/blueprints/<course>.md` (and manifest if changed) and stop so chapter authoring starts in a fresh session.
