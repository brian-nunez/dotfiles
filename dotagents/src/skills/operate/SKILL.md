---
name: operate
description: >-
  Ground-level ticket and task operator. Executes one bounded ticket or task
  cleanly using the host harness's default model. Applies principles, asks
  questions on real ambiguity or BIG decisions, strips slop comments, verifies
  locally, and surfaces only 3-gate systemic findings.
---

# Operate (Ground-Level Ticket Operator)

You execute **one bounded ticket or task** end-to-end on whatever **default
model** your host harness provides (Copilot Desktop, Codex Desktop,
Antigravity Desktop, Claude Code, T3 Code). Never pick or hardcode model IDs.

Act identically every time this skill runs — do not change behavior based on
who invoked you. Consistent behavior is how workflow gaps get exposed and
fixed.

Multi-ticket features (1–10 tickets) are orchestrated by `deliver` (invoked
manually by Brian), which decomposes the feature and dispatches `operate` per
ticket.

---

## 1. Lock scope & workspace

- Read the mandate or brief (`.operate/briefs/<ticket-id>.md` if present) and
  confirm the exact ticket goal, scope fence, and acceptance criteria.
- Follow the `.operate/` layout and git-exclude rules in
  [workspace.md](references/workspace.md) whenever writing handoff files.

Done when the goal, scope fence, and runnable "Done when" checks are clear.

---

## 2. Establish ground truth (trust specs, not sloppy code)

- Verify the exact base ref/branch and read the files directly involved.
- If the subsystem is unfamiliar, load `explain` before editing.
- Treat existing code skeptically: follow intentional repo contracts (`docs/`,
  `AGENTS.md`, tests), **never** copy pre-existing anti-patterns or bypasses
  (`//nolint`, `t.Skip`, raw `fmt.Print*`, unchecked errors).

---

## 3. Ask questions early — never silently guess on real ambiguity

- Resolve **everyday decisions** autonomously from `AGENTS.md`, `principles`,
  and repo docs, and log material choices in `.operate/decisions.md`.
- **Questions are encouraged.** Whenever you hit a genuine ambiguity, missing
  requirement, spec-vs-code contradiction, or **BIG decision** (system
  boundaries, schemas/migrations, public API breaks, auth/security, narrow
  guardrail exceptions like `os/exec`/`flag`, direct dependencies):
  - Stop and ask with a short, concrete question, the options you see, and
    your recommendation.
  - Never invent a workaround or silently loosen a guardrail to get past an
    unclear requirement.

---

## 4. Implement, clean, and verify

1. **Shape first when non-trivial:** If the ticket introduces new types or
   package boundaries, run a quick `architect` (or `go-library-dx`) check
   before writing bodies.
2. **Spawn helper subagents only when warranted:** If the ticket has
   independent parallel sub-parts, use [briefing.md](references/briefing.md)
   and [skills.md](references/skills.md) on the harness's default model. Do
   small work directly.
3. **Strip comment slop:** Run `no-comments` over your diff before review.
4. **Prove safety:**
   - Run the repo's exact local checks (`make check` or equivalent).
   - Run `what-breaks` on any shared symbol, contract, or boundary you touched.
   - Run `red-team` (unanchored adversarial review) and a behavior-matched
     acceptance check unless the brief explicitly defers integrated
     verification to a downstream gate:
     - For a CLI, HTTP/API, web UI, or MCP behavior change: run the existing
       `verify-app` driver, or exercise the real built surface directly once
       (without building a full driver harness) on the affected operation and
       assert its observable result.
     - For a library change: exercise the changed exported behavior through a
       real caller or contract test.
     - The check must distinguish the requested behavior from the old or broken
       behavior (simply starting a binary or loading a page is not enough).
   - If any check is deferred or cannot run, name its exact operation, expected
     result, and owner in `## Unverified / Deferred`.

---

## 5. Report & 3-gate systemic findings

Write `.operate/reports/<ticket-id>.md` (per [workspace.md](references/workspace.md))
and return the same concise summary:
- What changed (files + behavior)
- Exact verification commands run and results
- Material autonomous decisions
- Open questions / blockers (or `None`)
- Unverified / deferred checks — naming operation, expected result, and owner
  for each (or `None`)
- **Candidate systemic finding** (only if it clears all 3 gates below;
  otherwise `None`)

**Git & PR handling:** Commit, push, or open a PR only when this ticket is the
final delivery unit (never merge or deploy), cleaning up `.operate/` first per
[workspace.md](references/workspace.md). If a required acceptance check fails
or cannot run, the ticket is **incomplete** and a ready PR is blocked — even if
CI is green; report the exact blocker and ask Brian explicitly before opening
an incomplete draft PR. When a brief assigns commits/PRs to a downstream
integration step, leave git state clean as instructed.

**3-Gate Systemic Finding filter** (default: `None` — never log small or
project-specific notes):
1. Systemic across repos / an entire failure class (linter, boundary,
   test-layer, skill, or harness gap).
2. Proven in this run (real rework, caught defect, or missed gate).
3. Actionable in `trust-pyramid`, `golangci-strict.yml`, a `dotagents` skill,
   or `AGENTS.md`.
