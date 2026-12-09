---
name: what-breaks
description: >-
  Trace what a code change can break outside its diff — callers, contracts,
  persisted state, concurrency, build tags, and downstream modules — and prove
  safety by running real code and checks rather than writing prose assurances.
  Use before merging risky diffs, refactoring shared code, or reviewing a
  change you do not fully trust.
---

# What Breaks (Prove Safety Outside the Diff)

Most production regressions do not happen inside the changed lines — they
happen at a caller, consumer, build tag, or persisted-state boundary the diff
never touched. Never claim "this is safe" in prose; trace every affected
surface and prove it by running real checks.

## 1. Enumerate the diff's exported & behavioral surface

Inspect the change (`git diff <base>...HEAD` or the target commit):
- Every modified function signature, struct field, default value, error
  sentinel, HTTP route, CLI flag/exit code, env/config key, SQL query, or
  serialized format.
- Every implicit contract touched (ordering, nil vs. empty, concurrency
  locking, timeout/cancellation, file permissions, error wrapping).

## 2. Trace every consumer beyond the diff

Search the entire repository (and sibling modules in a monorepo):
- **Direct & transitive callers:** Find all references (`rg`, `go list -deps`,
  interface implementations, reflection/tag consumers).
- **Hidden build targets:** Check non-default build tags (`//go:build integration`,
  OS/arch files), `examples/`, scripts, `Makefile` targets, and CI workflows.
- **Persisted & wire state:** Existing DB rows, config files, caches, cookies,
  JSON/YAML/protobuf payloads written by older versions and read by the new
  version (and vice versa).
- **Library API compatibility (if a library):** Check against the latest
  released tag (`make api-check` / `gorelease` / `apidiff`).

## 3. Identify the single riskiest assumption & prove it by running code

For each high-risk consumer or assumption:
1. State the exact failure scenario ("If caller X passes Y, Z breaks").
2. **Run a real proof** — execute the affected test suite (`go test -race ./...`),
   run integration/build-tag targets (`go vet -tags integration ./...`), run
   `api-check`, or execute a targeted reproduction/contract test exercising
   that exact boundary.
3. If no test covers the risky consumer, add a contract or regression test
   (oracle sourced from docs/spec) and run it.

Unrun checks and hand-wavy reasoning ("looks safe because...") do **not**
count as proof. Mark anything you could not run explicitly as **unverified**.

## 4. Report

Return a compact impact report:
- **Changed contracts:** what moved.
- **Affected surfaces outside the diff:** callers, tags, persisted state, CI.
- **Proven safe (with exact command + result):** what actually ran and passed.
- **Broken or at risk (with evidence):** file:line + failing output or concrete
  mismatch.
- **Unverified gaps:** anything that could not be executed locally.
