---
name: correct
description: >-
  Turn any recurring mistake, bug, or review correction into a permanent
  deterministic check instead of another line of prose. Enforces the Trust
  Pyramid ladder (architecture -> types -> lint with fix-naming error -> test ->
  docs last) and proves the new check fails on a real past mistake. Use whenever
  Brian corrects an agent, a bug slips through review, or an anti-pattern repeats.
---

# Correct (Never Repeat a Mistake)

Every time you get corrected — or a bug, bypass, or anti-pattern slips through
review — the job is not finished when you fix the one instance. Push the rule
down to the **lowest deterministic layer** so the mistake cannot happen twice.

## 1. Name the mistake concretely

State the failure in one sentence and collect real evidence:
- The exact bad diff, commit, file:line, or review comment.
- The class of mistake (not just the one typo — e.g., "calling `http.Get`
  without a timeout", "importing an adapter from `core`", "returning `(nil, nil)`").
- Every other existing occurrence in the repo (`rg` / `go list` / AST scan).

Done when you have the exact mistake class and a count of existing instances.

## 2. Climb the enforcement ladder (lowest layer first)

Always pick the **earliest** layer that can make the mistake impossible. Never
reach for prose when a lower layer works:

1. **Architecture / package boundary:** Move code or tighten package visibility
   so the bad call cannot compile across packages; lock it in `boundary_test.go`
   or `depguard`.
2. **Type system:** Make the illegal state unrepresentable (distinct types,
   unexported fields with constructors, sentinel errors, exhaustive switches).
3. **Linter / static check:** Enable or tighten a linter in `.golangci.yml`
   (or ESLint), or add a `depguard` / `forbidigo` / AST rule whose **error
   message names the exact replacement** (e.g., *"use `bconfig` instead of
   `os.Getenv`"*).
4. **Executable test:** Add a regression test, contract test, property/invariant
   test, or fuzz seed (oracle sourced from docs/spec, never from the buggy code).
5. **Prose (last resort only):** Only when the rule genuinely requires human
   judgment that no static or runtime check can express.

Done when you have chosen the lowest viable layer and justified why any lower
layer could not catch it.

## 3. Prove the check fails on the mistake

Before declaring the check effective, prove it catches the real failure:
1. Run the new check against the unfixed code (or a minimal reproduction /
   throwaway fixture in a test) and observe the exact failure message.
2. Verify the failure message tells a future agent **how to fix the root cause**
   (not just that something failed).
3. Fix all existing instances in the repo cleanly in source (zero `//nolint`,
   zero `t.Skip`).
4. Re-run the full local gate (`make check` or repo equivalent) and confirm green.

If the check touches protected guardrail files (`.golangci.yml`, `Makefile`,
`scripts/`, `boundary_test.go`, `.github/`), call that out explicitly so Brian
can review and approve the guardrail change. When a legitimate exception to a
strict rule is required, justify it to Brian and scope it to the exact file or
folder — never loosen a rule project-wide.

## 4. Report

Return a short summary:
- **Mistake class:** what slipped through.
- **Layer chosen:** architecture / type / lint / test / prose (and why).
- **Proof:** the failing output before the fix and the passing gate after.
- **Existing instances cleaned up:** file count and paths.
