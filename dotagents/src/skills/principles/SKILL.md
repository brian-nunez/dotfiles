---
name: principles
description: >-
  Brian's core software engineering principles extracted from real Go
  applications and libraries: core-first thin wrappers, oracle independence,
  stdlib-first dependency minimalism, silent libraries, zero-suppression
  discipline, pinned tooling parity, and real-boundary verification. Use when
  making architecture, API, testing, or code-quality trade-offs.
---

# Engineering Principles

Ten non-negotiable engineering principles that shape how Brian builds
applications, libraries, and high-trust repositories. Every principle below
pairs with a concrete way to verify or enforce it — when a principle is
violated repeatedly, push it down into a linter, AST test, or CI gate using
the `correct` skill. Shared workflow vocabulary lives in
[references/glossary.md](references/glossary.md).

---

## 1. Core first, thin wrappers
All domain capability lives in the core (`internal/core` or the library
package). Entry points — CLI, HTTP/web UI, MCP, workers — are thin adapters
that translate inputs and outputs without owning business logic. Core never
touches user I/O (`fmt.Print*`, `os.Exit`, `flag`, stdin/stdout/stderr).

**Enforce with:** AST package-DAG and no-user-IO boundary tests (`boundary_test.go`)
plus `depguard` restricting `flag` and `os/exec` to adapter packages.

## 2. Design and docs are the source of truth (oracle independence)
Specs, godoc, and READMEs define intended behavior. Test oracles come from
that documentation, never from reading the implementation. When code and
documentation disagree, stop and surface the disagreement — never weaken a
test to match a bug.

**Enforce with:** Oracle-sourced contract, property, and fuzz tests; findings
triage (Bug vs. Quirk vs. Rule fallout).

## 3. Standard library first, dependency minimalism
Prefer the standard library. Heavy third-party dependencies belong in isolated
driver modules so core and parent modules stay dependency-light. Every new
direct dependency is an explicit, justified decision.

**Enforce with:** Dependency-boundary checks (`check-components`, `depguard`,
and ADR/decision-log entries for new direct dependencies).

## 4. No raw stdout prints; structured output and silent libraries
Production code never writes ad-hoc output with `fmt.Print*`, `print`, or
`println`. Services emit structured logs (`log/slog`), CLIs write to an
explicit `io.Writer` (`fmt.Fprint*`) so output is testable and redirectable,
and library code never logs, prints, exits, reads flags, uses global
randomness, or spawns processes — it returns values and sentinel errors
(`errors.Is` / `errors.As`) and lets the caller decide. No panic-driven
control flow.

**Enforce with:** `forbidigo` (global `fmt.Print*`/`print`/`println` ban),
`depguard`, `sloglint`, and `err113`/`errorlint`.

## 5. Deny by default; narrow, justified exceptions only (zero-suppression)
Start every repository at maximum strictness — dangerous or boundary-crossing
capabilities (`unsafe`, `os/exec`, `flag`, `math/rand*`, `log`, `fmt.Print*`,
`time.Sleep`, `http.DefaultClient`) are banned across the entire repo by
default. Never weaken or disable a guardrail project-wide. When a concrete
use case genuinely needs one (e.g., `os/exec` for an `ffmpeg` wrapper, `flag`
for `internal/cli/`), justify it to Brian and carve out **only the exact file
or folder** in `.golangci.yml` / `boundary_test.go` with a comment explaining
why. Never silence a finding with `//nolint`, `//lint:ignore`, `#nosec`, or
`t.Skip`.

**Enforce with:** Deny-by-default `depguard` + `forbidigo`, AST
`TestNoNolintDirectives`, `nolintlint`, and `scripts/guardrail-check.sh` in
PR CI.

## 6. Every probe becomes a permanent gate
A one-off command run for confidence (`govulncheck`, `deadcode`,
`go mod tidy -diff`, `api-check`, `coverage-check`, `guardrail-check`) proves
something only once. Turn every useful probe into a `make` target run
identically locally and in CI.

**Enforce with:** A single `make check` entrypoint shared by local development
and `.github/workflows/ci.yml`.

## 7. Pinned tooling parity
Local runs and CI must execute the exact same checksum-pinned tool binaries
(e.g., `scripts/tools.sh` installing into gitignored `.tools/`). Never depend
on ambient global binaries and never pollute `go.mod` with dev-only tools.

**Enforce with:** `scripts/tools.sh` + CI cache keyed on `scripts/tools.sh`.

## 8. Generated artifacts are never hand-edited
Never edit generated code or compiled assets by hand (`*_templ.go`, `*.pb.go`,
compiled CSS, rendered design artifacts). Change the source, regenerate, and
prove zero drift.

**Enforce with:** Regeneration check + clean `git status --porcelain` gate in CI.

## 9. Test behavior at real boundaries; never distort APIs for tests
Assert observable behavior, not internal implementation details. Hit high/100%
unit coverage by using internal seams, in-memory fakes, and deleting dead
branches — never by weakening visibility or distorting public APIs. Pair unit
tests (`-race`) with contract, regression, property/invariant, fuzz, real-dependency
integration (with zero-leak cleanup), and mutation tests.

**Enforce with:** `go test -race`, `coverage-check`, `Fuzz*` targets,
`//go:build integration` cleanup assertions, and nightly `gremlins`.

## 10. Clean, auditable history and contracts
Every commit follows Conventional Commits (`<type>(<scope>): <summary>`). Keep
PRs focused (one logical commit per PR where enforced), verify exported
library API compatibility mechanically against release tags, and record
costly-to-reverse decisions as MADR ADRs before implementation.

**Enforce with:** `commitlint` in CI, `scripts/api-check.sh` (`gorelease`),
and `docs/adr/`.
