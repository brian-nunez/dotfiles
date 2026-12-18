---
name: no-prose
description: >-
  Trigger this only if the user says 'no prose' or asks to audit agent-facing
  instructions (AGENTS.md, CLAUDE.md, rules, repo skills) and move
  enforceable rules into deterministic checks.
---

# No Prose (Thin Tip of the Trust Pyramid)

Prose is the weakest enforcement layer: it costs context tokens on every turn,
drifts silently from the code, and agents still violate it under load. Keep
agent-facing prose thin by moving every enforceable rule down into deterministic
checks and deleting everything else that does not earn its tokens.

## 1. Inventory all agent-facing prose

Locate every instruction file in the repository:
- `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.cursor/rules/*`
- Repo-local skills (`.agents/skills/*/SKILL.md`, `.github/skills/*`)
- Contributing / style guides referenced by agents

Break the rules down into an itemized table: one row per distinct instruction
with `file:line` and a short quote.

Done when every instruction rule is listed.

## 2. Classify each rule

Assign every rule to one of four buckets:

| Bucket | Meaning | Action |
| :--- | :--- | :--- |
| **Already enforced** | A compiler, linter, AST test, or CI check already blocks violations | **Delete from prose** (or replace with a one-line pointer to `make check`). |
| **Enforceable now** | Can be enforced by `depguard`, `forbidigo`, `golangci-lint`, ESLint, AST `boundary_test.go`, or a CI script | **Encode it** via the `correct` skill, verify it fails on a real violation, then **delete the prose**. |
| **Stale / contradicted** | Contradicts the current codebase, build scripts, or CI | **Delete or fix** after confirming ground truth with Brian when intent is unclear. |
| **Genuine judgment** | Taste, architecture boundaries, decision ownership, or product context that cannot be checked mechanically | **Keep and tighten** into one clear sentence. |

## 3. Propose before deleting

Present the classification table with:
- Rules to encode into deterministic checks (and the exact check for each)
- Rules to delete (already enforced or stale)
- Rules to keep (tightened wording)
- Estimated line/token reduction

Wait for Brian's approval before editing protected guardrail files or removing
rules whose intent is ambiguous.

## 4. Execute and verify

1. Implement the new deterministic checks first and prove each fails on a
   violation (follow `correct`).
2. Prune the prose files, keeping only genuine judgment rules and pointers to
   executable gates (`make check`).
3. Verify every remaining file link, command, and `make` target in the prose
   still resolves and runs cleanly.
4. Run the repo's full check suite (`make check`).

Done when the prose is measurably smaller, every moved rule has a passing
deterministic gate, and `make check` is green.
