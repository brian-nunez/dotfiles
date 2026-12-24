# Testing Layers Playbook

A high-trust codebase layers multiple independent verification techniques so
mistakes that slip past one layer are caught deterministically by another.
Each layer gives the Go form first, then the TypeScript form; the oracle rules
apply to both.

## Oracle Independence

A test is only independent when its **oracle**, the rule that decides pass or
fail, comes from somewhere other than the code under test. An oracle derived
from the implementation reproduces the implementation's bugs and stays green
forever: the circular test.

- **Source every oracle from documentation.** Read the godoc, README, or spec
  first, write the oracle from that text, and cite the sentence it encodes in
  the test's comment. A contract test that locks a known quirk says so
  explicitly.
- **A disagreement is a finding.** When the documented oracle and the code
  disagree, the test is doing its job. Keep the oracle as documented, record
  the disagreement, and classify it with the findings protocol in `SKILL.md`.
- **Brief subagents with the documentation.** A subagent writing tests gets
  the documentation text as its specification and the instruction to report
  every disagreement as a finding. A subagent left to read only the code
  writes an oracle that mirrors it.
- **Review oracles against the text.** Before accepting a fuzz or property
  test, compare each predicate (allowed characters, accepted inputs, error
  conditions) with the sentence it claims to encode.

## 1. Unit Tests with Race Detector (Mandatory)

- Always run `go test -race ./...` in `make test` and PR CI.
- Mark every shared test helper with `t.Helper()` (enforced by `thelper`).
- Keep unit tests fast, hermetic, and free of ambient host state (`t.TempDir()`,
  injected clocks, fake/in-memory adapters).

**TypeScript:**

- `node --test --test-randomize 'src/**/*.test.ts'` in `make test`: the
  built-in runner, no test framework dependency, and Node runs the TypeScript
  directly. Random order exposes tests that depend on each other's state, the
  failure `-race` exposes for shared memory.
- An unhandled rejection fails the run; `no-floating-promises` makes every test
  `await` its async work (fast-check's `assert` returns a promise).
- `.only`, `.skip`, `.todo`, and `t.skip()` are lint errors.
- No component unit tests for UI: the browser behavior is covered by the E2E
  layer (§8). Unit tests cover core logic, parsers, and adapters.

## 2. Contract Tests (Required)

Lock the repository's **current** public contracts as-is before refactoring so
no future PR silently breaks callers or tools. Assume existing behavior is the
contract unless the user explicitly asks to change it; report any surprising
quirks discovered while writing the tests.

Cover every external surface the repository exposes:

- **CLI contract (`internal/cli/contract_test.go`):**
  - Exact command list, non-empty summaries, `help <cmd>` and `<cmd> --help`.
  - Exit-code contract (`0` success, `2` usage/flag errors, `1` domain/runtime
    errors).
  - End-to-end local command flow verifying generated files and secret handling.
- **HTTP / Web contract (`internal/web/contract_test.go`):**
  - Every route's status code and `Content-Type` (including `404` for unknown
    routes).
  - Auth/session/CSRF/Host/Origin guards (`401`, `403`, `421`).
  - Required security headers (`X-Content-Type-Options`, `X-Frame-Options`,
    `Referrer-Policy`, `Content-Security-Policy`) on every response.
  - Redirect safety against open-redirect and CRLF payloads.
- **RPC / MCP / API schema contract (`internal/mcp/contract_test.go`):**
  - Exact registered tool/endpoint names, descriptions, input schemas, and
    safety annotations (`ReadOnlyHint`, `DestructiveHint`, `IdempotentHint`,
    `OpenWorldHint`).
  - Read-only mode guarantee (zero mutating tools registered).
  - Structured JSON response shapes and path/scope escape refusals.
- **Core / library contract (`internal/core/contract_test.go`):**
  - Exported error sentinels (`errors.Is`), resource/config pins, secret
    redaction guarantees, and output mode contracts.
- **Library API compatibility (published libraries):** The exported API of
  every released module is the contract, and the release tags record it.
  - `scripts/api-check.sh` (run by `make api-check` and a PR workflow job)
    finds the modules a change touches and runs pinned `gorelease` (or
    `apidiff`) against each module's latest stable release tag.
  - An incompatible change passes only when a commit marks it breaking
    (Conventional Commits `!` or a `BREAKING CHANGE:` footer). A breaking
    change past v1 also needs the `/vN` module path.
  - Self-test the script against a throwaway repository and a local
    `file://` module proxy that serves the released version, covering: a
    compatible addition passes, an unmarked removal fails, a marked removal
    passes, and a module with no stable tag is skipped.

**TypeScript:** the same surfaces, with these tools:

- **HTTP contract:** start the real server on port 0 inside the test and call it
  with `fetch`; assert status, `content-type`, security headers, and the JSON
  shape parsed as `unknown`.
- **Library API compatibility:** `@microsoft/api-extractor` writes the public
  API report (`etc/<package>.api.md`), committed and diffed in `make api-check`
  against the report at the latest release tag; the same Conventional Commits
  `!` / `BREAKING CHANGE:` rule applies. `publint` and
  `@arethetypeswrong/cli` check that `package.json` `exports` resolve for every
  consumer (ESM, types). Self-test the gate with a throwaway package, as for
  Go.

## 3. Regression Tests (Required)

Every bug, security finding, or CI flake that gets fixed receives a dedicated
test case or fuzz seed pinning the exact failure input (e.g., `/%2f%2fevil.com`,
`" .localhost"`, lowercase Docker 29 `error: no such object: <id>`).

## 4. Property & Invariant Tests (Required)

Unit tests often mirror the implementation's assumptions. Invariant tests check
universal laws across randomized valid inputs (using a deterministic seeded
`math/rand/v2.NewPCG` in tests so failures always reproduce):

- **Round-trip invariant:** Generate randomized valid specs/models -> serialize
  -> parse -> validate -> assert exact structural preservation.
- **Determinism invariant:** Render outputs twice from identical inputs ->
  assert every output file's path, permissions, and bytes are identical.
- **Secret non-leak invariant:** Generate unique high-entropy secrets -> run
  renders/exports/scaffolds/error paths -> assert no secret value ever leaks
  into non-secret files, HTML, logs, or responses.
- **Allocator / collision invariant:** Verify port, subnet, or ID allocators
  never collide with reserved/taken entries and stay within bounds.

**TypeScript:** `fast-check` (pinned dev dependency) with a fixed `seed` and
`numRuns` in every `assert`, so a failure reproduces and shrinks to its smallest
input. Name the arbitraries as constants (the nested-call limit is 3), and
`await` each `assert`.

## 5. Native Go Fuzz Tests (Required)

Add stdlib `Fuzz*` targets (`*testing.F`, zero extra dependencies) on every
parser, validator, merger, and untrusted input boundary:

- Config/YAML/JSON parsers and validators (must never panic; valid docs
  round-trip).
- Security validators: redirect paths, `Host`/`Origin` parsers, hostname/SAN
  certificate constraints, path traversal checks.
- Config mergers / template engines (owned/protected keys can never be
  overridden via case tricks, YAML aliases, merge keys, or custom tags).

Seed corpus runs automatically on every `go test ./...`. Run active fuzzing
via `make test-fuzz` (`FUZZTIME=3s` locally, `FUZZTIME=30s` nightly).

**TypeScript:** Node has no built-in fuzzer, so each target is a corpus-driven
fuzz test (`*.fuzz.test.ts`) on the same boundaries:

- **Corpus:** committed under `fuzz-corpus/<target>/`, with the documented
  valid inputs and every input that ever failed. Each run replays the corpus,
  then mutates it with fast-check arbitraries for the time budget.
- **Budget:** `FUZZ_BUDGET_MS` defaults to 30 seconds and is hard-capped at 180
  seconds, so a stray setting can't stall CI.
- **Time each input.** A target that only checks results misses inputs that
  hang. Every input runs under a per-input time cap (`SLOW_MS`, 1 second), and
  exceeding it is a failure written to the corpus. A ReDoS or a quadratic parser
  shows up here first.
- **Oracle:** never throws, never accepts what the spec rejects, and valid
  inputs round-trip; the same oracle rules as the Go targets.
- Use a coverage-guided JavaScript fuzzer only after verifying, at adoption,
  that it is maintained and supports the pinned Node.

## 6. Real-Dependency Integration Tests (Required)

Test against real binaries and containers (Docker, databases, brokers, proxies)
rather than mocks alone, gated behind `//go:build integration`:

- Run on `main` (and before releases) if too slow for every PR; keep fast
  enough via bounded parallelism (e.g., lab slot semaphore).
- **Always assert zero leaked resources** (containers, networks, volumes) both
  in `t.Cleanup` and as a final `if: always()` CI step.
- **Watch out for real-world CI container pitfalls:**
  - Never capture `docker run -d` container IDs with `CombinedOutput()`; on a
    cold CI runner, image pull progress on stderr pollutes stdout. Use
    `cmd.Output()` (stdout only) and pass `--name`.
  - Avoid unnecessary `docker compose up --build` mid-test when preserving
    container logs across crash-recovery checks; older Compose versions can
    recreate unchanged built services and drop earlier logs.
  - Handle case/message drift across daemon versions (e.g., Docker 29 lowercase
    `error: no such object:`).

**TypeScript:** `*.integration.test.ts` files run by `make test-integration`
against a separate Compose project per run: its own project name, its own
loopback address or ports, and its own image tags, so it never touches a
developer's running stack. `after()` hooks and a final CI step assert that no
containers, networks, or volumes are left.

## 7. Nightly Deep Verification (Nice to Have)

Add `.github/workflows/nightly.yml` (`schedule` + `workflow_dispatch`) for
checks too slow for per-PR feedback:

- **Active fuzzing:** `make test-fuzz FUZZTIME=30s` across all fuzz targets.
- **Mutation testing (`gremlins`):** Run pinned `gremlins unleash
  --timeout-coefficient 20` against critical pure packages (auth, PKI, secrets,
  spec/parsers, business rules) to verify tests actually fail when code is
  mutated. Once baseline efficacy is known, consider adding
  `--threshold-efficacy <N>`.
- **Mutation testing (TypeScript, StrykerJS):** `stryker.config.json` with the
  `command` test runner running `node --test` on the module's tests, `mutate`
  set per critical module (one `make test-mutation MUTATION_MODULE=<name>` run
  each), `incremental` results under `reports/`, and a `thresholds.break` per
  module set just under its measured score so a drop fails. Run test files that
  share process state in separate `node --test` processes. The TypeScript
  checker plugin needs the TypeScript JavaScript API, so it waits for
  `typescript-eslint`'s move to TypeScript 7.
- **Thin E2E browser smoke tests (if the repo has a web UI):** Keep a small
  Playwright smoke spec in TypeScript (`tests/e2e/smoke.spec.ts` +
  `scripts/e2e.sh`) that boots the real compiled binary against a throwaway
  workspace, checks auth, key routes, interactive search/data endpoints, and
  asserts **zero console errors and zero uncaught page errors**. Isolate E2E npm
  deps under `tests/e2e/` and gitignore `tests/e2e/node_modules/`.

## 8. E2E for a TypeScript Web App (Required when it has a UI)

In a TypeScript repository with a UI, Playwright end-to-end tests are the UI's
test layer, not a nightly extra: component behavior is tested here, in a real
browser, and nowhere else.

- **Specs in TypeScript** (`e2e/*.spec.ts`), linted by the `playwright` plugin
  (no `waitForTimeout`, no `.only`/`.skip`, web-first assertions, locators by
  role and label) and type-checked by `e2e/tsconfig.json`.
- **`playwright.config.ts`:** `BASE_URL` is required and has no default host;
  `forbidOnly: true`; `retries: 0`, because a flake is a finding to fix;
  `trace: 'retain-on-failure'`.
- **Hermetic:** every third-party host the pages load (fonts, payment SDKs,
  analytics) is answered locally with `context.route` in a `beforeEach`, and any
  request to a host that is not routed fails the test. Hosts the test builds
  (a stand-in service's URL) come from `BASE_URL`, never a hard-coded
  `localhost`.
- **Isolated stack:** the run targets its own Compose project and address, so
  parallel runs and a developer's stack never collide.
- **Zero console errors and zero uncaught page errors** in every test.
