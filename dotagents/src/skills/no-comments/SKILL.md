---
name: no-comments
description: >-
  Audit code comments across a diff or package, strip slop, restatement,
  stale notes, and workaround-justifying comments, and turn real invariants
  claimed in comments into types, lints, or tests. Use before opening a PR,
  during cleanup passes, or when reviewing agent-generated code.
---

# No Comments (Code Over Commentary)

Agents use comments to restate obvious code and to justify hacks instead of
fixing root causes. Comments go stale, cannot be enforced by the compiler, and
teach future agents to copy workarounds.

Keep only comments that carry real external contract or non-obvious **why**.

## 1. Scope the audit

Determine the target:
- Current diff (`git diff main...HEAD`) by default, or
- Specific packages/files named by the user.

Scan every comment in scope (excluding generated files).

## 2. Classify every comment

| Class | Examples | Action |
| :--- | :--- | :--- |
| **Slop / restatement** | `// increment counter`, `// return error if nil`, section banners (`// --- helpers ---`), step numbers (`// Step 1: ...`) | **Delete.** |
| **Hack justification** | `// sleep briefly to avoid race`, `// workaround for ...`, `// ignore error here because ...` | **Flag as a defect.** Fix the root cause instead of keeping the hack + comment. |
| **Claimed invariant** | `// must be called with mu held`, `// never empty`, `// only called from cli` | **Encode it** (type, assertion, `depguard`, or test via `correct`), then delete the comment if the code now proves it. |
| **Stale / dead** | Commented-out code, outdated TODOs, descriptions contradicting current code | **Delete.** |
| **Keep (legitimate)** | Package `doc.go` & exported godoc (contract, zero-value, concurrency), compiler/build directives (`//go:build`, `//go:embed`), genuine non-obvious *why* (external protocol quirk, subtle concurrency ordering, security rationale) | **Keep** (tighten if wordy). |

Never delete a `//nolint` comment by leaving the bug in place — fix the
underlying linter finding (or move a genuinely unavoidable exception into
`.golangci.yml` with path + rule + reason).

## 3. Apply and verify

1. Remove all slop, restatement, and stale comments.
2. Present any **hack justification** or **claimed invariant** findings that
   require behavior or API changes before altering public behavior.
3. For approved encodings, add the type/lint/test check first and verify it.
4. Run the repo's formatter, linter, and tests (`make check` or equivalent).

Done when zero slop/restatement/workaround comments remain in scope, every
kept comment earns its place, and all checks pass.
