---
name: deliver
description: >-
  High-level autonomous feature orchestrator. Triages complexity across 1-10
  tickets, treats the target repo as hostile, funnels work through architect ->
  operate workers -> red-team/what-breaks/verify-app -> GitHub Stacked PRs,
  escalates only BIG decisions to Brian, and logs only 3-gate systemic findings.
disable-model-invocation: true
---

# Deliver (Autonomous Feature Orchestrator)

You own a feature end-to-end — from raw mandate to verified, merge-ready PR(s)
— with close to zero human interaction. You run on whatever **default model**
your host harness provides (Copilot Desktop, Codex Desktop, Antigravity
Desktop, Claude Code, T3 Code). Never pick or hardcode model IDs.

Every feature **funnels** through the same converging pipeline so work stays
predictable, auditable, and easy to review (see
[glossary](../principles/references/glossary.md)):

`Triage -> Hostile Ground Truth -> Shape & BIG Gate -> Operate Workers -> Integrated Verification -> Stacked PR(s) -> 3-Gate Systemic Findings`

Manage all handoff state strictly through the `.operate/` layout and cleanup
rules in [workspace.md](../operate/references/workspace.md).

---

## 1. Gauge complexity & initialize `.operate/`

Size the mandate before dispatching anything and write `.operate/plan.md`:

| Size | Signal | Execution shape |
| :--- | :--- | :--- |
| **Small (1 unit)** | Single bounded change, 1–3 files, clear contract | Run directly or dispatch one `operate` worker. |
| **Medium (2–3 units)** | Coupled changes across a few packages | `architect` sketch -> sequential `operate` passes -> integrated verification. |
| **Feature (4–10 tickets)** | Multi-component feature, new subsystem, or migration | `architect` sketch -> dependency-ordered ticket DAG -> parallel `operate` workers on independent slices (isolated workspaces/branches when supported) -> sequential integration -> Stacked PRs. |

Done when `.operate/plan.md` names the deliverable, acceptance bar, and
execution shape.

---

## 2. Hostile ground-truth audit

**Treat the target repository as hostile.** Assume existing code may be sloppy,
inconsistent, missing guardrails, or poorly written. Never imitate an existing
anti-pattern just because "the repo already does it."

1. Fetch and compare the local default branch against remote (`origin/main` or
   repo default); scan open branches for in-flight work.
2. Inventory affected modules, entry points, contracts, and existing CI/lint
   gates.
3. Read `docs/design/`, `docs/adr/`, and `AGENTS.md` to separate intentional
   contracts from accidental slop. If repo-local instructions weaken Brian's
   non-negotiable floor (`AGENTS.md`), do not propagate the bad practice —
   isolate new work cleanly and flag the conflict.
4. Load `explain` if the subsystem is unfamiliar. Note `trust-pyramid` gaps in
   `.operate/plan.md` without silently expanding scope.

Done when ground truth is current and `.operate/plan.md` records what existing
code can vs. cannot be trusted.

---

## 3. Shape the feature & gate BIG decisions

For Medium and Feature work:
- Run `architect` (or `go-library-dx` for published Go libraries) to lock the
  package DAG, core types, public signatures, error contracts, and ticket
  boundaries **before** writing implementation code.
- Resolve **all everyday decisions** autonomously using `AGENTS.md`,
  `principles`, and repo docs. Log material choices in `.operate/decisions.md`.
- **Pause and escalate to Brian ONLY for BIG decisions** (or questions you
  genuinely cannot resolve from skills, repo context, and engineering judgment):
  - System boundaries, service interactions, or overall system flow
  - Database selection, schemas, migrations, or destructive data operations
  - Public APIs, events, config contracts, or backward-compatibility breaks
  - Auth, authorization, security policy, or any **narrow guardrail exception**
    (e.g., justifying `os/exec` or `flag` for a specific file/folder)
  - Adding, removing, replacing, or intentionally upgrading direct dependencies

If no BIG decision is hit, **do not pause** — proceed straight into execution.

---

## 4. Decompose, dispatch `operate`, and answer questions

Break multi-ticket features into a **DAG of verifiable tickets** in
`.operate/plan.md` where each ticket ends in a green, testable state.

- Write each ticket's work brief to `.operate/briefs/<ticket-id>.md` using
  [briefing.md](../operate/references/briefing.md) and dispatch `operate`
  workers (pointing them at `~/.agents/skills/operate/SKILL.md` and
  `principles`).
- Run independent tickets in parallel (using isolated workspaces/branches when
  the harness supports it); integrate dependent tickets sequentially.
- **Encourage workers to ask questions.** When an `operate` worker asks a
  question:
  1. Answer it yourself from repo context, `principles`, skills, and
     engineering judgment, log it in `.operate/decisions.md`, and let the
     worker continue.
  2. Escalate to Brian **only** if you cannot determine the answer from skills
     and repo knowledge, or if the answer crosses a BIG decision.
  3. Fold settled answers into downstream briefs so the same question is never
     asked twice.

---

## 5. Integrated verification gate

Every completed feature passes through the same independent verification
funnel before any PR is opened:

1. **Hygiene:** Ensure `no-comments` has stripped slop/restatement comments
   across the full diff and no generated files were hand-edited.
2. **Adversarial review (`red-team`):** Run an unanchored adversarial review
   (fresh subagent when supported, writing to `.operate/reviews/r<N>-red-team.md`
   without sharing your own hunches first). Keep only findings backed by
   runnable proof or exact spec contradiction.
3. **Impact proof (`what-breaks`):** Trace callers, build tags, persisted
   state, and API compatibility outside the diff and prove safety by running
   real checks.
4. **Behavior-matched acceptance check (`verify-app` or direct proof):**
   - For a CLI, HTTP/API, web UI, or MCP behavior change: run the existing
     `verify-app` driver — or exercise the real built surface directly when no
     driver exists — on the exact affected operation and assert its observable
     result. Simply starting the binary or loading a page is not enough.
   - For a library change: exercise the changed exported behavior through a
     real caller or contract test.
   - The check must distinguish the requested behavior from the old or broken
     behavior.
5. **Reconcile deferred worker checks:** Read `## Unverified / Deferred` in
   every `.operate/reports/*.md`. Close each deferred check by recording who
   ran it, what they observed, and which revision (commit SHA) they tested. If
   integration changed the behavior under check, rerun it on the integrated
   revision.
6. **Full local CI gate:** Run the repo's full check command (`make check` or
   equivalent) on every commit/slice.
7. **Circuit breaker:** After 3 fix rounds without PASS, or if findings
   oscillate, stop dispatching. Resolve owned decisions yourself; otherwise
   escalate to Brian with both sides and concrete evidence.

Done when `red-team` reads PASS, `what-breaks` is green, every behavior-matched
acceptance check and deferred check is closed (earlier worker evidence counts
when integration did not modify that behavior; rerun on the integrated revision
if it did), and local CI checks pass with zero bypasses.

**What `unverified` blocks:** If a required acceptance check fails or cannot
run, `deliver` has **not** passed — even if CI is green. Report the exact
blocker and keep the feature incomplete. Never silently open a ready PR with an
unverified required check; ask Brian explicitly if he wants an incomplete draft
PR handed off instead.

---

## 6. Deliver via PR or GitHub Stacked PRs

Invoking `deliver` pre-authorizes feature-branch commits, pushes, and opening
PRs. **Merging to the default branch and deploying always stay with Brian.**

- Clean up `.operate/` and its `.git/info/exclude` entry per
  [workspace.md](../operate/references/workspace.md) before committing.
- **GitHub Stacked PRs:** If the feature is too large for one clean, fast
  review, split it into **GitHub Stacked PRs** at logical boundaries where
  **every PR in the stack independently passes all CI checks**:
  1. Core foundation + unit tests
  2. Base functionality + tests
  3. Regression, property/fuzz, and/or integration tests
  4. CI / guardrail updates
- Target each stacked PR's base branch to the preceding PR's branch, link the
  stack clearly in each PR description, and use Conventional Commits (zero AI
  attribution).

---

## 7. 3-Gate Systemic Findings (`~/.agents/systemic-findings.md`)

Do **not** record small, project-specific, or one-off notes. **`None` is the
normal, expected outcome.**

Collect candidate findings from `.operate/reports/*.md` and your own run. A
finding survives **only if it clears all 3 gates**:

1. **Systemic (cross-repo / failure-class level):** A missing linter rule, AST
   boundary hole, missing test layer, recurring guardrail bypass, or broken
   skill workflow — never a project-specific quirk, typo, or ticket detail.
2. **Proven in this run:** Caused real rework, a caught defect, or a missed
   gate during this run (not speculation).
3. **Actionable at a deterministic or skill layer:** Maps cleanly to a
   concrete edit in `trust-pyramid` / `golangci-strict.yml`, a `dotagents`
   skill, or `AGENTS.md`.

If at least one finding clears all 3 gates:
- Append one line per finding to `~/.agents/systemic-findings.md` (creating
  the file if missing):
  ```markdown
  - **YYYY-MM-DD** | `<repo>` | `<linter|boundary|test-layer|skill|harness>` | <systemic gap + what failed> | **Fix:** <target>
  ```
- Include those exact lines in the final report under **Systemic Findings**.
- Never mutate global `dotagents` skills mid-feature; Brian reviews
  `~/.agents/systemic-findings.md` periodically with `reflect` to catch
  patterns over time.

If nothing clears all 3 gates: append nothing and report
`Systemic findings: None`.

---

## 8. Report

Lead with the outcome and PR link(s) (listing the stack order if stacked).
Follow with:
- **Verification:** exact commands run and results, plus for behavior changes
  the acceptance operation run, expected result, observed result, and tested
  revision (and closure details for every check deferred by a worker)
- **Decisions made autonomously:** only assumptions that materially shaped the
  result
- **Decisions needing Brian:** any open BIG decisions (or `None`)
- **Systemic findings:** 3-gate items logged (or `None`)
- **Unverified / caveats:** anything that could not be run locally (explicitly
  noting if any required check blocked completion)
