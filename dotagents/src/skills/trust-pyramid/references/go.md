# Go Guardrails Playbook

Concrete Go tooling, linter configuration, AST boundary tests, and CI wiring
used when migrating a Go repository up the Trust Pyramid.

## 1. Local & CI Tooling Parity (`scripts/tools.sh`)

Never rely on unpinned global binaries or mismatched GitHub Actions versions,
and do not pollute `go.mod` with dev-only linter modules.

- Pin every tool version in one script (`scripts/tools.sh`) and install into a
  gitignored `.tools/` directory (`/.tools/` in `.gitignore`):
  - `golangci-lint`: download official release tarball for `darwin`/`linux`
    (`amd64`/`arm64`) and verify against pinned **SHA-256 checksums**.
  - `govulncheck` (`golang.org/x/vuln/cmd/govulncheck@<pinned-version>`)
  - `deadcode` (`golang.org/x/tools/cmd/deadcode@<pinned-version>`)
  - `gorelease` (`golang.org/x/exp/cmd/gorelease@<pseudo-version>`) for the
    library API compatibility gate. It has no tagged releases, so pin a
    pseudo-version.
  - `gremlins` (`github.com/go-gremlins/gremlins/cmd/gremlins@<pinned-version>`)
    installed on demand for mutation testing so regular PR checks stay fast.
- Wire both `Makefile` (`fmt`, `fmt-check`, `lint`, `vuln`, `deadcode`,
  `test-mutation`) and `.github/workflows/ci.yml` through `scripts/tools.sh`.
- Cache `.tools/` in GitHub Actions keyed on `runner.os`, `runner.arch`, and
  `hashFiles('scripts/tools.sh', ...)`.

### Standard `Makefile` targets

- `make tools` — install pinned PR check tools into `.tools/`
- `make fmt` — run pinned `golangci-lint fmt ./...` and `golangci-lint run --fix ./...`
- `make fmt-check` — `golangci-lint fmt --diff ./...` (strict CI check)
- `make vet` — `go vet ./...` plus every non-default build tag (`go vet -tags integration ./...`)
- `make lint` — `golangci-lint run ./...`
- `make vuln` — `govulncheck ./...`
- `make deadcode` — fail if `deadcode -test ./...` prints any unreachable function
- `make test` — `go test -race ./...`
- `make tidy-check` — `go mod tidy -diff`
- `make api-check` — library API compatibility against the latest release
  tag ([testing layers §2](testing-layers.md))
- `make check` — runs every PR gate in order (`fmt-check vet lint vuln deadcode test test-scripts <drift-checks> tidy-check`, plus `api-check` for a library)

## 2. Strict `.golangci.yml` (v2)

Start from the canonical, schema-verified explicit template in
[golangci-strict.yml](golangci-strict.yml). It uses `linters.default: none`
with every active linter explicitly named so upgrades and policy changes stay
visible in review, and verifies cleanly with `golangci-lint config verify`.

Include non-default build tags in `run.build-tags` (e.g. `integration`) so test
harnesses are linted with the same rigor as production code.

### Key highlights of `golangci-strict.yml`

- **Formatting:** `gofmt` (`simplify: true`), `gofumpt`, `goimports` (with
  `local-prefixes` set to the module path), and `golines` (`max-len: 100`).
- **Architecture & banned APIs (deny by default, lint errors as instructions):**
  - `depguard` (each restricted package has its own named rule so exceptions
    stay surgical):
    - **Denied everywhere by default:** `unsafe`, `os/exec`, `flag`,
      `math/rand$`, `math/rand/v2$`, `log$`, `testing` (non-test), and
      deprecated packages (`github.com/golang/protobuf`,
      `github.com/satori/go.uuid`, `github.com/gofrs/uuid$`).
    - **Narrow loosening only:** Never disable a rule project-wide. If a
      specific use case genuinely requires one (e.g., `os/exec` in an `ffmpeg`
      adapter, `flag` in `internal/cli/**`), justify it to the maintainer and
      exclude **only that exact file or folder** on **only that rule** with a
      comment explaining why.
    - **Library profile (e.g. `bkit`):** Also enable `no-slog-in-library` to
      deny `log/slog` in non-test library code.
  - `forbidigo`:
    - Ban `http.DefaultClient`, `http.Get`, `http.Post`, `http.PostForm`,
      `http.Head` in production code (force explicit `*http.Client` with
      timeouts).
    - Ban `time.Sleep` in production code (force context-aware timers/tickers).
    - Ban `fmt.Print*`, `print`, and `println` in all production code (force
      structured `log/slog` in services, `fmt.Fprint*` to an explicit
      `io.Writer` in CLIs, and returned values/errors in libraries).
- **Security & SQL:** `gosec` (command injection, weak crypto, perms, integer
  overflow, open redirects, symlink TOCTOU `G122`, slice bounds `G602`,
  goroutine context leaks `G118`), `unqueryvet` (forbid `SELECT *`),
  `rowserrcheck`, `sqlclosecheck`, `bidichk`, `asciicheck`.
- **Correctness, modern Go & resource safety:** `errcheck` (type assertions +
  blank identifiers), `govet` (`enable-all: true`, `shadow.strict: true`,
  excluding `fieldalignment`), `staticcheck` (`checks: [all]`), `asasalint`,
  `bodyclose`, `canonicalheader`, `containedctx`, `contextcheck`,
  `copyloopvar`, `durationcheck`, `err113`, `errchkjson`, `errname`,
  `errorlint`, `exhaustive` (`[switch, mapliteral, typeswitch]`,
  `default-signifies-exhaustive: false`), `exhaustruct_v5` (with stdlib/option
  `ignore-patterns`), `exptostd`, `fatcontext`, `forcetypeassert`,
  `gocheckcompilerdirectives`, `gochecknoinits`, `gochecksumtype`, `gocritic`,
  `goprintffuncname`, `intrange`, `iotamixing`, `loggercheck`, `makezero`,
  `mirror`, `modernize`, `musttag`, `nilerr`, `nilnesserr`, `nilnil`, `noctx`,
  `nolintlint`, `nosprintfhostport`, `perfsprint`, `prealloc`, `predeclared`,
  `promlinter`, `protogetter`, `reassign`, `recvcheck`, `revive`, `sloglint`,
  `spancheck`, `unconvert`, `unparam`, `usestdlibvars`, `wastedassign`.
- **Complexity & structure:** `cyclop` (`max-complexity: 15`,
  `package-average: 8.0`), `gocognit` (`min-complexity: 15`), `funlen`
  (`60` lines / `40` statements), `nestif`, `decorder`, `funcorder`, `dupl`,
  `dupword`, `embeddedstructfieldcheck`, `goconst`, `godot`, `godox`,
  `gomoddirectives`, `iface`, `inamedparam`, `interfacebloat` (`max: 8`),
  `misspell` (`locale: US`), `mnd`, `nonamedreturns`, `tagalign`, `whitespace`,
  `wsl_v5`, and `wrapcheck` (**app profile**; disable in **library profile**
  when returning sentinel errors directly for `errors.Is`).
- **Test rigor:** `paralleltest`, `testableexamples`, `testifylint`,
  `testpackage`, `thelper`, `tparallel`, `usetesting`.
- **Intentionally omitted:** `gochecknoglobals` (conflicts with sentinel
  errors), `ireturn` (conflicts with functional options returning unexported
  types), `varnamelen` (noisy on idiomatic short Go names), and redundant
  aliases (`gocyclo`, `lll`, `nakedret`, `nlreturn`, `noinlineerr`).

### Exclusion hygiene (zero `//nolint` policy)

- Do **not** scatter `//nolint` comments across Go source files.
- Keep `_test.go` exclusions narrow: allow table-driven fixtures and test
  helpers (`dupl`, `err113`, `exhaustruct_v5`, `forbidigo`, `funlen`,
  `goconst`, `gosec`, `mnd`, `wrapcheck`) while keeping `errcheck`,
  `bodyclose`, and `noctx` enforced in tests.
- Exclude generated files (`_templ.go`, `*.pb.go`, etc.) only from hand-style
  linters, and verify them with a dedicated regeneration drift check in CI.
- Any rare, genuinely justified exception belongs in `.golangci.yml` under
  `linters.exclusions.rules` scoped to the exact file path and rule/message
  with a comment explaining why — where `Guardrail audit` reviews every change.
- Always run `golangci-lint config verify` after editing `.golangci.yml`.

## 3. AST Architecture Boundary Tests (`boundary_test.go`)

Complement `depguard` with a fast Go unit test (`go/parser` + `go/ast`) that
runs in `go test`:

1. **`TestPackageArchitectureBoundaries`:**
   - Survey the current graph with:
     ```bash
     go list -json ./...
     ```
   - Declare an explicit `allowedInternalImports` map listing **every**
     production package in the repo and the exact internal packages it may
     import.
   - Fail if any new package is added without being registered in the table.
   - Enforce layer direction (e.g., thin wrappers like `cli`/`http`/`mcp` talk
     only to `core`/`service`; leaf packages like `errs`/`pki`/`domain` import
     zero higher layers).
   - Double-enforce `os/exec` allowlist (exact file paths), `unsafe` ban, and
     `math/rand` ban in security packages.
2. **`TestCoreHasNoUserIO`** (for apps with CLI/web/MCP wrappers over a core):
   - Walk core and lower packages with `go/ast` and forbid `fmt.Print*`,
     `os.Exit`, `os.Stdin`/`Stdout`/`Stderr`, `log.Print*`/`Fatal*`/`Panic*`,
     and `flag`.
3. **`TestNoNolintDirectives`:**
   - Parse every non-generated `.go` file with `parser.ParseComments` and fail
     if any comment begins with `//nolint` or `// nolint`.

## 4. Common Security & Correctness Fixes During Migration

When enabling these checks on an existing Go codebase, fix real issues directly:

- **Open redirects (`gosec G710`):** Validate redirect targets both before and
  after `url.Parse` (reject `//`, `/\`, percent-encoded `/%2f%2f`, schemes,
  hosts, and `\r\n`) and reconstruct a clean relative URI (`&url.URL{Path, RawQuery}`).
- **Symlink TOCTOU in `filepath.WalkDir` (`gosec G122`):** Scope file/dir
  removals inside a managed directory using `os.OpenRoot(dir)` (Go 1.24+) and
  `root.Remove(...)`.
- **Detached shutdown context (`contextcheck` / `gosec G118`):** Use
  `context.WithTimeout(context.WithoutCancel(ctx), d)` instead of
  `context.Background()` in shutdown goroutines.
- **Unchecked stride loops (`gosec G602`):** Change `for i := 0; i < len(s); i += 2`
  to `for i := 0; i+1 < len(s); i += 2` (or slice-advance with `len(s) >= 2`).
- **Context-free listen/sleep (`noctx` / `forbidigo`):** Use
  `(&net.ListenConfig{}).Listen(ctx, ...)` and `time.NewTicker` / `time.NewTimer`
  with `select` on `ctx.Done()`.
- **Ambiguous `(nil, nil)` returns (`nilnil`):** Return `(val, ok, err)` or a
  sentinel error instead.

## 5. CI Uncommitted-Changes & Drift Gate

In `.github/workflows/ci.yml`, finish the check job with a clean working tree
assertion (`git status --porcelain`) after running `fmt-check`, `tidy-check`,
and code-generation checks so stale generated files can never land.
