# Backend / Go API Spike (Isolated Under `.operate/spike/`)

A minimal, runnable scratch program isolated under `.operate/spike/<slug>/`
to settle a concrete backend, Go API, concurrency, or protocol question before
`architect` locks in the real design.

Use this for experiment-settleable choices (for example, testing how a Go
library call site feels, checking a third-party protocol quirk, or verifying
an algorithmic/concurrency assumption).

---

## Process

### 1. Isolate cleanly from the repo's build & lint graph
- Create `.operate/spike/<slug>/` and verify `.operate/` is in
  `.git/info/exclude` (never edit `.gitignore`).
- Give a Go spike its own tiny `main.go` (and its own `go.mod` if it tests an
  external package or sits inside a Go repo root) so `go test ./...`,
  `golangci-lint`, `boundary_test.go`, `deadcode`, and `coverage-check` in the
  main repo never scan it.
- Never add dependencies to the repo's real `go.mod` during a spike.

### 2. State the question and print observable output
Put the exact question in a 2-line comment at the top of `main.go`. Write the
smallest in-memory runnable code that exercises the question and prints clear
observed results to stdout (remember: spikes are throwaway — normal production
rules like `forbidigo` on `fmt.Print*` do not apply inside `.operate/spike/`).

### 3. Run it and capture the verdict
Execute the spike (`cd .operate/spike/<slug> && go run .`) and report:
- **Question tested**
- **What was observed** (exact output / behavior)
- **Recommendation** (which option won and why)

### 4. Clean up before production work
Delete `.operate/spike/<slug>/` (or save it on a `spike/<slug>` branch if
worth keeping as reference) before running `architect`, `operate`, or
`deliver`. Rewrite the chosen approach cleanly in production code with full
guardrails and tests.

---

## Anti-patterns
- Modifying the repo's real `go.mod`, production packages, or `.golangci.yml`
  during a spike.
- Writing unit tests or production abstractions inside a throwaway spike.
- Copying spike code directly into production without rewriting it to meet
  `principles` and repo guardrails.
