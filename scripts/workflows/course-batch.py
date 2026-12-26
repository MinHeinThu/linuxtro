"""
Universal Parallel Course-Batch Workflow for Linuxtro (all 10 courses).

Runs ONE course at a time in conflict-free parallel batches of 3-4 chapters:
  Phase 1 (optional): Course Blueprint (docs/blueprints/<course>.md)
  Phase 2 (parallel): Fresh isolated agent per chapter (edits ONLY its own chapter dir!)
  Phase 3 (sequential): Merge new conceptIds into src/courses/concepts.ts, run targeted
                        audits + typecheck + vitest, update docs/current-status.md,
                        and create clean per-chapter Conventional Commits.

Usage via run_workflow:
  Args = {
    "course": "git",                  # course id in src/curriculum/<course>.json
    "chapters": ["G.1", "G.2", "G.3"],# 3-4 chapters per batch recommended
    "mode": "review",                 # "write" or "review"
    "run_blueprint": True             # run Phase 1 if blueprint missing or True
  }
"""

import json
import os

course_id = args["course"]
chapter_codes = args.get("chapters", [])
mode = args.get("mode", "write")  # "write" | "review"
run_blueprint = bool(args.get("run_blueprint", False))
blueprint_scope = args.get("blueprint_scope", "")  # optional e.g. "L.9-L.17"
is_linux = course_id == "linux"

root = WORKSPACES[0]
manifest_path = os.path.join(root, "src", "curriculum", f"{course_id}.json")
blueprint_rel = f"docs/blueprints/{course_id}.md"
blueprint_abs = os.path.join(root, blueprint_rel)

with open(manifest_path, "r", encoding="utf-8") as f:
    manifest = json.load(f)

chapters_by_code = {ch["code"]: ch for ch in manifest["chapters"]}
selected = []
for code in chapter_codes:
    if code not in chapters_by_code:
        raise ValueError(f"Chapter {code!r} not found in {manifest_path}")
    selected.append(chapters_by_code[code])

book = manifest["primaryBook"]
log(f"Course: {manifest['number']}. {course_id} ({manifest['status']}) · mode={mode} · chapters={chapter_codes}")

# ── Phase 1: Course Blueprint (sequential, runs once per course) ──
if run_blueprint or not os.path.exists(blueprint_abs):
    phase(f"Phase 1: Blueprint ({course_id})")
    scope_note = (
        f"Scope focus: ONLY chapters {blueprint_scope} (skip earlier chapters to save tokens). "
        if blueprint_scope
        else ""
    )
    pdf_hint = (
        f"For PDF books, use `python3 -c \"import fitz; ...\"` to inspect the TOC/headings cleanly rather than loading the entire PDF. "
        if book.get("kind") == "pdf"
        else ""
    )
    bp_result = await agent(
        prompt=(
            f"Read .agents/skills/course-blueprint/SKILL.md and follow it strictly for course '{course_id}'.\n"
            f"Primary book: {book['title']} ({book['edition']} Ed.) at {book['localPath']}.\n"
            f"{scope_note}{pdf_hint}"
            f"Write compact {blueprint_rel} (< 95 lines) covering chapter progression, exact book page/section ranges, "
            f"key inline commands, Security-by-Default threats/controls per chapter, and modern corrections "
            f"(e.g. Rocky Linux 9/10 / modern tooling) for any outdated book sections.\n"
            f"Commit {blueprint_rel} (and manifest only if changed) with a Conventional Commit, then call finish."
        ),
        schema={"type": "string"},
        role=f"Blueprint ({course_id})",
    )
    log(f"Blueprint done: {bp_result}")

# ── Phase 2: Parallel Isolated Chapter Workers (zero shared-file edits!) ──
WORKER_SCHEMA = {
    "type": "object",
    "properties": {
        "chapter": {"type": "string"},
        "dir": {"type": "string"},
        "status": {"type": "string", "enum": ["ok", "blocked"]},
        "summary": {"type": "string"},
        "newConcepts": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "titleEn": {"type": "string"},
                    "titleMy": {"type": "string"},
                },
                "required": ["id", "titleEn", "titleMy"],
            },
        },
    },
    "required": ["chapter", "dir", "status", "summary", "newConcepts"],
}


def make_worker_prompt(ch):
    code = ch["code"]
    ch_dir = ch["dir"]
    level = ch["level"]
    title = ch["titleEn"]
    sections = ", ".join(ch.get("bookSections", []))
    skill_path = (
        ".agents/skills/cold-review/SKILL.md"
        if mode == "review"
        else ".agents/skills/write-chapter/SKILL.md"
    )
    action = (
        "Perform a strict 6-point cold review and directly fix concrete defects"
        if mode == "review"
        else "Author/complete this chapter (both Task A content.mdx/meta.json and Task B labs/traces/quiz)"
    )
    chapter_files = (
        "content.mdx, chapter.meta.json, concepts.json, labs.json, traces.json, quiz.json (read checklist.json for ID references)"
        if is_linux
        else "content.mdx, meta.json, labs.json, traces.json, quiz.json"
    )
    if book.get("kind") == "pdf":
        book_read_hint = (
            f"4. The matching book chapter pages (bookChapter={ch.get('bookChapter')}, sections={sections}) in {book['localPath']} "
            f"— use `python3 -c \"import fitz; ...\"` to extract ONLY this chapter's pages from the PDF."
        )
    elif book.get("kind") == "epub":
        ch_num = ch.get("bookChapter")
        epub_slug = f"ch{int(ch_num):02d}.xhtml" if isinstance(ch_num, int) else str(ch_num)
        book_read_hint = (
            f"4. The matching book chapter `{epub_slug}` (bookChapter={ch_num}, sections={sections}) inside EPUB `{book['localPath']}` "
            f"— extract ONLY `{epub_slug}` text via `python3 -c \"import zipfile, re; ...\"` (never load the whole EPUB)."
        )
    else:
        book_read_hint = f"4. The matching book chapter slice (bookChapter={ch.get('bookChapter')}, sections={sections}) in {book['localPath']}"
    linux_specific = (
        f"\nLINUX-SPECIFIC PRESERVATION & QUALITY RULES:\n"
        f"- NEVER remove or rename existing MDX imports/components (`Chapter*HeroScenes`, 2D/3D scene components, `SectionRef`, `BeyondBook`, `Warning`, `TermTooltip`) or edit `scenes*.tsx` / `Chapter*View.tsx`.\n"
        f"- NEVER delete or rename existing concept IDs, lab IDs, or quiz IDs (they are referenced by `checklist.json` and tests); deepen/upgrade existing items and append new ones cleanly.\n"
        f"- Deepen thin 1-2 sentence sections into genuine beginner-friendly Burmese mental models with inline runnable commands + flag breakdowns + realistic/representative output walkthroughs while reading, faithful to *How Linux Works* (3rd Ed.) plus Rocky Linux 9/10 notes inside `<BeyondBook>` where helpful.\n"
        f"- Register any new Linux concept IDs directly in `{ch_dir}/concepts.json` and return `newConcepts: []` (Linux does NOT use `src/courses/concepts.ts`).\n"
        f"- Hard safety: no real block devices, no host `/etc/fstab` or persistent `/etc/systemd/system/` writes, no `losetup -D`, never fabricate `capturedOn` (keep simulated/pending markers honest).\n"
        if is_linux
        else ""
    )
    concept_isolation_rule = (
        f"- Keep all concept edits strictly inside `{ch_dir}/concepts.json` and return `newConcepts: []`."
        if is_linux
        else f"- You MAY read src/courses/concepts.ts to reuse existing concept IDs; return any NEW concept IDs you used in quiz.json via the `newConcepts` array in `finish`."
    )
    return (
        f"{action} for ONLY chapter {code} ({title}, {level}) in course '{course_id}'.\n\n"
        f"Read ONLY:\n"
        f"1. {skill_path}\n"
        f"2. The row for {code} in {blueprint_rel}\n"
        f"3. Existing files inside {ch_dir}/ ({chapter_files})\n"
        f"{book_read_hint}\n\n"
        f"Mandatory quality & token-efficiency standards:\n"
        f"- Crisp, high-signal Burmese prose targeting 1.05x-1.25x of the word floor (no filler padding; in MDX escape `<digit` as `&lt;digit`, never use raw LaTeX `$...$` with `{{}}`, and never put raw `*` inside HTML `<code>` tags — use backticks or Unicode instead).\n"
        f"- Command clarity (CRITICAL): For every non-trivial inline command, explain (1) WHEN to run it in real work (Daily vs Incident), (2) what each flag/argument does, and (3) Before->After state / expected output. Populate `meta.json` `commands[]` with 3-5 concrete `cmd` + `noteMy` recipes.\n"
        f"- Security-by-Default: dedicated security pitfalls & hardening subsection + >=1 security hardening lab step + >=1 security quiz question.\n"
        f"- 2-Part Practical Labs (REQUIRED in labs.json):\n"
        f"  * Part 1 (`kind: \"guided-build\"`, `scenarioMy`): 1 connected multi-step hands-on build lab (3-4 steps with `stateCarryOverMy` chaining state + clean teardown at the end; omit `setup` rather than empty string `\"\"`).\n"
        f"  * Part 2 (`kind: \"problem-solving\"`, `scenarioMy`): 2 unguided multi-fault incident labs with `setup` (isolated `/var/tmp/lt_*` sandbox), hidden reference `command`, and visible read-only `verifyCommand`.\n"
        f"  * Strict schemas: `labs.json` MUST use `tier: \"A\"|\"B\"|\"C\"`, `requires: []`, `expect: [{{kind, value, hintMy}}]`, `cleanup: string[]`, and include `Simulated` in `capturedOn` when `simulatedFallback: true`. `quiz.json` MUST randomize MCQ answer positions across indices 0-3 (never all index 0). `traces.json` MUST be a JSON array `CommandTrace[]` (`id`, `command`, `sectionRef`, `steps`) with `layer` in `shell|user|syscall|vfs|kernel|driver|hardware|network`; reuse valid registered `animation.scene` + `phases` from sibling chapters; `meta.json` MUST include `id`, `code`, `level`, `titleEn`, `titleMy`, `summaryMy`, `deepDiveMy`, `commands`, `keyPointsMy`.\n"
        f"- Preserve valid existing content; deepen/fix rather than deleting.\n"
        f"{linux_specific}\n"
        f"STRICT PARALLEL ISOLATION & TOKEN RULES (DO NOT VIOLATE):\n"
        f"- Edit ONLY files inside {ch_dir}/.\n"
        f"- DO NOT edit src/courses/concepts.ts, docs/current-status.md, src/curriculum/*.json, or any other chapter.\n"
        f"- DO NOT run git add/commit or redundant `npm test`/`npm run build` inside workers (Phase 3 runs full gates once per batch).\n"
        f"{concept_isolation_rule}\n"
        f"- Verify ONLY with `npm run content:audit -- --chapter {code}` (must show 0 errors, 0 warnings) before calling `finish`."
    )


if selected:
    phase(f"Phase 2: Parallel {mode} ({', '.join(chapter_codes)})")
    worker_results = await parallel(
        selected,
        lambda ch: agent(
            prompt=make_worker_prompt(ch),
            schema=WORKER_SCHEMA,
            role=f"{mode.capitalize()} {ch['code']} ({ch['level']})",
        ),
    )

    for res in worker_results:
        log(f"[{res['chapter']}] {res['status']}: {res['summary']} (newConcepts={len(res['newConcepts'])})")

    # ── Phase 3: Sequential Aggregator (concepts.ts + full validation + commits) ──
    phase(f"Phase 3: Merge, Validate & Commit ({course_id})")
    payload = json.dumps(worker_results, ensure_ascii=False, indent=2)
    concept_step = (
        "1. Linux stores concepts per chapter in each chapter's own `concepts.json`; verify no changes are needed in `src/courses/concepts.ts`."
        if is_linux
        else f"1. If any worker returned `newConcepts` not yet present in `src/courses/concepts.ts`, register them cleanly under course '{course_id}' in `src/courses/concepts.ts`."
    )
    agg_result = await agent(
        prompt=(
            f"All parallel chapter workers for course '{course_id}' ({', '.join(chapter_codes)}) have finished editing their own directories.\n\n"
            f"Worker outputs:\n{payload}\n\n"
            f"Your sequential integration tasks:\n"
            f"{concept_step}\n"
            f"1b. If this is a non-Linux course and any new chapter directory (e.g. m00, m09..m16) was created, wire it into `src/courses/{course_id}Course.tsx` in exact `courseOrder` so it renders in the live UI.\n"
            f"2. Run targeted audits for each chapter: "
            + " && ".join(f"npm run content:audit -- --chapter {c}" for c in chapter_codes)
            + "\n"
            f"3. Run `npm run typecheck && npm run test:content && npm test && npm run build` (and fix any concept/schema/TS/MDX issues introduced by the batch).\n"
            f"4. Update `docs/current-status.md` concisely with the completed batch (preserve Git progress notes untouched).\n"
            f"5. Create clean Conventional Commits (explicit `git add` per chapter directory + shared files; never `git add .`).\n"
            f"6. Return a concise markdown summary table of each chapter's final metrics and commit hashes via `finish`."
        ),
        schema={"type": "string"},
        role=f"Integrate & Commit ({course_id})",
    )
    log(agg_result)
    print(agg_result)
else:
    print(f"Blueprint-only run complete for {course_id}.")
