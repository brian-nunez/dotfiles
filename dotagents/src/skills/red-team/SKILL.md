---
name: red-team
description: >-
  Run an evidence-backed adversarial review of a diff, PR, or design to find
  blind spots, edge cases, race conditions, security flaws, and spec
  contradictions. Only findings proven by a runnable reproduction or exact
  evidence survive. Use before shipping important changes, stress-testing a
  design, or running independent cross-model review.
---

# Red Team (Adversarial, Proof-Only Review)

Polite code reviews miss subtle bugs; ungrounded nitpicks waste time. This
skill attacks a diff or design from multiple adversarial angles and **keeps
only findings backed by runnable proof or exact source/spec evidence**.

Works identically across Copilot Desktop, Codex Desktop, and Antigravity
Desktop: if the host supports subagents (or cross-model dispatch via `operate`),
run the adversarial passes in parallel with unanchored briefs; otherwise run
each pass sequentially in this session.

## 1. Lock the target and ground truth

Identify:
- **Target:** branch diff (`git diff <base>...HEAD`), commit range, or design doc.
- **Oracle (source of truth):** relevant specs, ADRs, godoc, README, and
  existing contract tests. Never judge correctness by reading only the new code.

## 2. Attack from four adversarial angles

Inspect the target with a hostile mindset — assume there is a real bug hiding
in every non-trivial branch:

1. **Correctness & edge cases:** Zero values, nil vs. empty, boundary lengths,
   Unicode/encoding/CRLF, partial failures, retries/idempotency, error wrapping
   (`errors.Is` / `errors.As`), and spec/godoc contradictions.
2. **Concurrency & resource lifecycle:** Data races, lock ordering, goroutine
   leaks, context cancellation/timeouts, unclosed HTTP bodies/rows/files,
   temp-file/container cleanup on failure.
3. **Security & trust boundaries:** Path traversal, symlink TOCTOU, open
   redirects, injection (SQL/command/header/template), auth/CSRF/Origin checks,
   secret leakage into logs/errors/HTML.
4. **Guardrails & test honesty:** Circular tests (test mirrors buggy code
   instead of the spec), weakened assertions, silent bypasses (`//nolint`,
   `t.Skip`), project-wide guardrail loosening (any rule disabled repo-wide
   instead of justified and scoped to the exact file or folder), dead
   branches, or unverified generated files.

## 3. Prove or drop every finding

Apply a strict filter before reporting anything:
- **Code/behavior bug:** Reproduce it with a failing test, fuzz input, `go test -race`,
  command output, or exact `file:line` contradiction against the documented spec.
- **Design flaw:** Construct a concrete counterexample trace (sequence of
  inputs/events that violates an invariant).
- **Drop** speculative "might be an issue" guesses, style nitpicks already
  owned by formatters/linters, and unverified suspicions.

## 4. Classify and report

Group surviving findings by severity — **Blocker**, **Major**, **Minor**
(cap optional improvements at 3 and keep them out of the verdict):

For each finding report:
- **Severity & location:** `file:line` (or design section)
- **Claim:** one sentence describing the failure
- **Proof:** exact command + output, failing test/input, or spec quote vs. code
- **Suggested fix:** root-cause fix (and whether a deterministic check via
  `correct` should prevent recurrence)

End with an explicit verdict:
- **PASS:** zero Blockers and zero Majors.
- **FAIL:** list the exact Blockers/Majors that must be resolved before merge.
