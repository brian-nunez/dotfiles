---
name: royale
description: >-
  Spawn N parallel competing candidates on the same task using the host
  harness's default model, score them with a fresh unanchored judge against a
  hidden rubric, pick the strongest base, graft the best ideas from losing
  candidates by hand, and verify the synthesized result. Use when a single
  attempt at a non-trivial design, API, or implementation would risk locking in
  the wrong shape.
disable-model-invocation: true
---

# Royale (Competing Candidates & Hand-Grafted Synthesis)

When a design, public API, or non-trivial implementation has multiple viable
shapes, the first draft often anchors you on a suboptimal boundary. This skill
runs **N isolated candidates** on the exact same task using whatever **default
model** your host harness provides (Copilot Desktop, Codex Desktop, Antigravity
Desktop, Claude Code, T3 Code), judges them cleanly, picks the strongest base,
and hand-grafts the best ideas from the losers into one coherent result.

Never pick or hardcode model IDs. If the host harness does not support parallel
subagents, degrade gracefully to **sequential isolated drafts** in separate
directories or worktrees, resetting your framing between drafts, and run the
cross-judge pass fresh before choosing a base.

Open a checklist with one entry per phase (`Frame`, `Fan out`, `Cross-judge`,
`Pick a base`, `Graft`, `Verify`) before launching anything.

---

## Phase 1: Frame

Every candidate receives the same prompt, so the prompt is the contract.

1. **State the artifact:** Name the exact deliverable each candidate must
   produce (package layout, public API, implementation diff, or design doc) and
   the shared grounding paths (specs, existing source files, contract tests).
2. **Derive the hidden rubric:** Write **3–6 concrete, gradeable criteria**
   defining success on *this* task (e.g., boundary clarity, failure-mode
   handling, API surface minimalism, testability, adherence to repo invariants).
   Keep the rubric hidden from candidates — they see only the task and shared
   grounding so they cannot optimize for the grading sheet instead of the
   problem.
3. **Choose N and isolate workspaces:**
   - Pick `N = 2` or `3` (use `3` when the design space is wide; `2` when
     testing two clear directions).
   - Give every candidate its own isolated output location so candidates never
     collide on shared files: a dedicated git worktree (required for code
     inside a Go/JS module root so build/lint tools never scan sibling
     candidates) or `.operate/royale/<slug>/candidate-<n>/` for docs, specs,
     and non-module artifacts (never `/tmp`).
   - Add `.operate/` to `.git/info/exclude` if not already present (never edit
     the repo's tracked `.gitignore`), following `operate`'s workspace rules.

---

## Phase 2: Fan out

Launch all `N` candidates in parallel on the host harness's default model (or
run them sequentially in their isolated locations when parallel subagents are
unavailable).

Give every candidate:
- The identical task prompt and shared grounding paths.
- Its own isolated output path.
- Instructions to produce both:
  1. The target artifact.
  2. A short rationale (`rationale.md` or brief summary) naming the alternatives
     it considered and what it rejected.

If a candidate fails or produces no usable output, continue with `N - 1` and
record the dropout. If fewer than two viable candidates remain, stop and re-run
rather than treating a single draft as a royale.

---

## Phase 3: Cross-judge

After all Phase 2 candidates finish, spawn one fresh, **unanchored**, read-only
judge on the host harness's default model.

- Provide only the task prompt, shared grounding, hidden rubric, and neutral
  candidate labels (`candidate-1`, `candidate-2`, `candidate-3`) with their
  paths. Withhold your own preliminary impressions.
- Instruct the judge to score every candidate **criterion by criterion** against
  the rubric with concrete citations (`file:line` or exact excerpts) and
  recommend one base candidate.
- If the host harness cannot spawn a separate read-only subagent, perform the
  same criterion-by-criterion scoring pass with explicit citations before
  comparing totals or picking a favorite.

---

## Phase 4: Pick a base

Read every candidate end to end before choosing.

1. Score each candidate yourself **criterion by criterion** against the rubric —
   never on holistic feel — then compare your scores with the cross-judge's
   verdict.
2. Agreement confirms the base. Disagreement means either one side is biased or
   a rubric criterion was ambiguous; inspect both rationales and the disputed
   criteria before deciding.
3. Prefer the base that a future maintainer can extend most easily without
   breaking invariants. When two candidates tie, favor the **cleaner boundary**,
   **smaller API surface**, and fewer moving parts (per `principles`).

---

## Phase 5: Graft

Walk each losing candidate once more to extract what is genuinely worth porting
into the chosen base — typically **1–2 targeted ideas** per candidate, never a
mechanical mashup of competing designs.

- **Integrate by hand:** Fold each graft into the base from first principles so
  types, naming, error contracts, and control flow stay unified under one mental
  model. Never paste incompatible abstractions side by side.
- **Convergence:** If the candidates independently converge on essentially the
  same shape, treat that as strong validation. Note the convergence and ship the
  consensus shape without forcing unnecessary grafts.
- **Wild divergence:** If candidates solve different problems or disagree on
  fundamental requirements, Phase 1 was under-specified. Stop, tighten the
  framing (escalating any unsettled BIG decisions to Brian), and re-run rather
  than averaging incompatible approaches.

---

## Phase 6: Verify

Prove the synthesized artifact with real checks — never assume a grafted result
is sound just because its source candidates looked good.

1. Run the repository's exact verification suite (`make check`, unit/integration
   tests, race detector, linters).
2. Run `red-team` (and `what-breaks` when modifying shared contracts or
   boundaries) against the synthesized result, and strip comment slop with
   `no-comments`.
3. If verification exposes a defect the royale missed, diagnose the root cause:
   either Phase 1 missed a constraint (re-frame and re-run) or a losing
   candidate already handled it and you missed the graft (return to Phase 5).
   Never paper over the seam.
4. Before committing or opening a PR, remove candidate git worktrees and clean
   up `.operate/royale/<slug>/` (and `.operate/` + `.git/info/exclude` per
   `operate`'s workspace cleanup rules) so zero scratch artifacts remain.

---

## Output

Deliver the single synthesized artifact alongside a concise synthesis note:

- **Chosen base & why:** rubric comparison summary
- **Cross-judge verdict:** recommendation and resolution of any disagreement
- **Grafts applied:** each ported idea, its source candidate, and how it was
  integrated
- **Rejected ideas:** notable alternatives left behind and why
- **Run notes:** convergence, re-frames, or candidate dropouts (or `None`)
- **Verification:** exact commands/checks run and their results
