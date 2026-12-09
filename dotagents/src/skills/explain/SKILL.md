---
name: explain
description: >-
  Explain how a subsystem works at runtime (flow, package ownership, layer
  boundaries) and why it was built that way (git history, ADRs, design docs,
  trade-offs), backed strictly by file:line and commit evidence. Use before
  modifying unfamiliar code, answering "how does X work" or "why is Y built
  this way", or deciding where new code belongs.
---

# Explain (`how` + `why`)

Understanding a subsystem before editing it prevents misplaced code,
duplicated abstractions, and regressions against past decisions. Every claim
in this guide must cite real evidence (`file:line`, ADR, or commit SHA) —
never guess intent or describe unverified behavior.

## 1. Pick the angle (or run both)

- **How (runtime & placement):** Trace execution from entry point to leaf,
  identify which package owns what, and map the dependency boundaries.
- **Why (rationale & archaeology):** Trace *why* the current design exists
  using ADRs, design docs, and `git log` / `git blame`.
- **Teach / onboard:** Combine both into one clear, layered mental model.

## 2. Gather primary evidence (read-only)

Do not edit files. Collect facts directly from the repo:
- **Runtime path (`how`):** Entry point (`cmd/`, handler, CLI command) ->
  core/domain -> adapters/storage -> external I/O. Check `go list -json ./...`
  and any `boundary_test.go` or `.golangci.yml` `depguard` rules to confirm
  enforced layering.
- **Design rationale (`why`):**
  - Search `docs/adr/`, `docs/design/`, and `AGENTS.md`.
  - Run `git log -n 15 --oneline -- <paths>` and `git log -S "<symbol>" --oneline`
    to find the commits that introduced or changed the behavior, then read the
    commit messages and diffs.
- If the subsystem is a complex lifecycle or workflow in Go, pair with
  `state-machine-analysis`.

## 3. Synthesize a crisp mental model

Keep the explanation scannable, concrete, and jargon-light:

1. **One-paragraph summary:** What the subsystem owns and what it explicitly
   does *not* own.
2. **Runtime flow (`how`):** Ordered step-by-step trace (or a small Mermaid
   flowchart) with `file:line` links at every handoff.
3. **Boundaries & invariants:** What callers must provide, what the subsystem
   guarantees, and what lint/boundary checks enforce it.
4. **Why it works this way (`why`):** Key decisions, rejected alternatives,
   constraints, and regressions it guards against — each cited to an ADR,
   design doc, or commit SHA. Explicitly mark anything with no recorded
   rationale as **unknown / inferred from code**.
5. **Placement guidance (when asked "where does X live"):** Exact package/file
   recommendation that respects the repo's dependency DAG.
