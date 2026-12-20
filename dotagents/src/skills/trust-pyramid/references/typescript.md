# TypeScript Guardrails Playbook

Concrete TypeScript tooling, lint configuration, boundary checks, and CI wiring
used when migrating a TypeScript repository up the Trust Pyramid. New
JavaScript projects are TypeScript only: a repository of plain JavaScript gets a
Wave 0 move to TypeScript, which is a BIG decision for the maintainer. JSDoc
types checked by `checkJs` are not a target.

The verified template lives in [ts-strict/](ts-strict/). It assumes a
`src/server/` (Node), `src/web/` (React), and `e2e/` (Playwright) layout; rename
the globs and the per-directory `tsconfig.json` files to the repository's own
layout. The React (TSX) profile is in [react.md](react.md).

## 1. Local & CI Tooling Parity (`tools/lint/`)

Never rely on a global `node`, `npx`, or editor-bundled TypeScript, and keep
check tools out of the application's `package.json`.

- **One pinned tools package.** `tools/lint/package.json` lists every check tool
  at an exact version (`save-exact=true`) with a committed lockfile:
  ESLint and its plugins, `typescript-eslint`, both TypeScript versions (below),
  Prettier, knip, dependency-cruiser, and StrykerJS. Security overrides go in
  its `overrides` block with the advisory they answer.
- **Two TypeScript versions, on purpose.** TypeScript 7 (`tsc`, the native
  compiler) checks the types. `typescript-eslint` reads types through the
  TypeScript JavaScript API, which it supports up to 6.0, so the tools package
  holds `typescript@6.0.x` for the linter and
  `"@typescript/native": "npm:typescript@7.x"` for `tsc`. Call the compiler as
  `tools/lint/node_modules/@typescript/native/bin/tsc`, never through `.bin/tsc`,
  whose target depends on install order. Remove TypeScript 6 once
  `typescript-eslint` reads types from TypeScript 7 (its experimental `tsgo`
  backend already does).
- **Pinned runtime.** Every target runs in `node:<exact>-alpine@sha256:<digest>`
  as the host user (`docker run --rm --user $(id -u):$(id -g) -e HOME=/tmp -v
  "$PWD":/w -w /w`), so files written into the checkout are not owned by root.
  `package.json` pins `engines.node` and `packageManager` to the image's
  versions.
- **Install scripts off.** `.npmrc` sets `ignore-scripts=true`. A dependency
  whose install script is needed is a narrow, reviewed exception.
- **Stamped installs.** Each `npm ci` target depends on its `package.json` and
  `package-lock.json` and touches `node_modules/.package-lock.json`, so Make
  reinstalls only when the lockfile changes.
- **New files are checked before `git add`.** File lists come from
  `git ls-files --cached --others --exclude-standard`, filtered through
  `$(wildcard ...)` so deleted files drop out.
- **TypeScript only.** The boundary test fails on any `.js`, `.mjs`, or `.cjs`
  file outside `node_modules/`. Config files are `.ts` (ESLint loads
  `eslint.config.ts` natively with `--flag unstable_native_nodejs_ts_config`), or
  `.json`/`.jsonc` when the tool has no TypeScript config.

### Standard `Makefile` targets

- `make tools` — `npm ci` in `tools/lint/` (and the app's own install)
- `make fmt` / `make fmt-check` — `prettier --write .` / `prettier --check .`
- `make typecheck` — `tsc -p <dir>` for every `tsconfig.json` (the root one for
  config files, `src/server`, `src/web`, `e2e`, `tools/lint`); this is `go vet`
  across every build tag
- `make lint` — `eslint --flag unstable_native_nodejs_ts_config --max-warnings 0 .`
- `make lint-fix` — `eslint --fix`, then `prettier --write`; a fix can need a
  second run when one rule's autofix trips another
- `make vuln` — `npm audit --audit-level=moderate` for every package; the
  shipped app adds `--omit=dev`
- `make deadcode` — `knip` (unused files, exports, and dependencies)
- `make lockfile-check` — `npm ci` fails when `package.json` and the lockfile
  disagree, so the install targets are the `go mod tidy -diff` gate
- `make test-boundary` — `depcruise src e2e` and the boundary test
- `make test` — `node --test --test-randomize 'src/**/*.test.ts'` (Node runs
  TypeScript directly; random order is the `-race` analogue for order-dependent
  tests)
- `make api-check` — library only: the API report diff
  ([testing layers §2](testing-layers.md))
- `make check` — every PR gate in order: `fmt-check typecheck lint vuln deadcode
  lockfile-check drift-check test-boundary test test-contract test-invariant
  test-fuzz`, plus `test-e2e` when the repository has a UI (E2E is the UI's
  test layer); `test-mutation` runs nightly or before release

## 2. Strict TypeScript (`tsconfig.base.json`)

Every project extends one base with `strict` plus the checks `strict` leaves
out: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
`noPropertyAccessFromIndexSignature`, `noImplicitOverride`, `noImplicitReturns`,
`noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters`,
`allowUnreachableCode: false`, `allowUnusedLabels: false`,
`verbatimModuleSyntax`, `isolatedModules`, and `erasableSyntaxOnly` (Node strips
types; no `enum`, `namespace`, or parameter properties). Relative imports name
their `.ts` file (`allowImportingTsExtensions`,
`rewriteRelativeImportExtensions`). `skipLibCheck` stays `false` for app code;
only the tools project sets it, for third-party plugin typings.

The base `lib` is `esnext` for Node. Browser code overrides it with `es2024`,
`dom`, and `dom.iterable`: an API is used once it is Baseline widely available.

## 3. Strict ESLint (`eslint.config.ts` + `tools/lint/`)

The template is the TypeScript counterpart of
[golangci-strict.yml](golangci-strict.yml): deny by default, every decision
visible in review, every message an instruction.

### The rule registry (`tools/lint/registry.ts`)

- **Every rule of every loaded plugin is on**, except the ones `off.ts` turns off
  with a written reason. `options.ts` sets the rules that need settings. This
  matches `enable-all` plus a disable list.
- **The config refuses to load** when `off.ts` or `options.ts` names a rule that
  does not exist, a rule is both off and set, or an off rule has no reason. A
  plugin upgrade therefore turns its new rules on, and a renamed rule cannot
  linger.
- **Reasons are a closed set:** it contradicts a pinned form, conflicts with
  Prettier, duplicates a rule that is on (named), is checked by `tsc`, does
  nothing without project settings, or does not apply.
- **File groups** add plugins: base (all `.ts`/`.tsx`), Node, browser, React,
  e2e. A narrower group changes earlier decisions through `restate()`, which
  still checks every name.

### Loaded plugins

`typescript-eslint` (typed rules through `projectService`), `import-x`, `promise`,
`regexp`, `security`, `sonarjs`, `unicorn`, `eslint-comments`, and the local
plugin for all code; `n` for Node; `no-unsanitized` for browser code;
`playwright` for e2e; the React profile for `.tsx`.

### Banned by default (lint errors as instructions)

Each entry is in `forms.ts` or `options.ts` with a message naming the
replacement. Loosen only for the exact file, in `eslint.config.ts`, with the
reason.

| Banned | Use instead |
| :--- | :--- |
| `any`, `as` (except `as const`), non-null `!` | `unknown` plus a type guard; typed values |
| `enum`, `namespace`, parameter properties | A union of string literals; a module; explicit fields |
| Classes (except `class XError extends Error`) | Functions, types, and plain objects |
| `export { a, b }` lists, default exports | `export` on the declaration (config files a tool reads are the exception) |
| `for`, `for…in`, `do…while`, `forEach` | `for…of` (with `.entries()`), `while` |
| `Math.random` | `crypto.randomUUID()` / `crypto.getRandomValues()`; tests use a fixed fast-check seed |
| `console` | The logger module |
| `process.env` outside the entry point | A typed `Config` passed in |
| `process.stdout` / `stderr` / `stdin` outside the logger | The logger; core returns values and errors |
| `process.exit` | `process.exitCode`, and close servers and handles |
| `fetch` without `signal` | `signal: AbortSignal.timeout(ms)` (or `AbortSignal.any` with the caller's) |
| Sync `fs` calls inside functions | `node:fs/promises`; only startup code at module top level may block |
| `new Promise` around `setTimeout` | `await setTimeout(ms, undefined, { signal })` from `node:timers/promises` |
| `node:child_process`, `node:vm` | Denied; `child_process` gets a one-file exception when justified |
| `axios`, `node-fetch`, `request`, `moment`, `lodash` | Global `fetch`, `Date` + `Intl`, built-ins |
| `.only`, `.skip`, `.todo`, `.fixme`, `t.skip()` | Fix the test or delete it |
| `/* */` comments, `TODO`/`FIXME` | `//` lines (`/** */` only for TSDoc); do it or track it outside the code |

Outside data enters as `unknown`: `JSON.parse`, request bodies, and
`response.json()` are assigned to `unknown` and leave through one parser that
returns a typed value or a rejection. The `no-unsafe-*` rules turn any shortcut
into an error.

### Pinned forms (one way)

Named imports and exports; `import type` on its own line; function declarations
for named functions and arrows for callbacks; `type` over `interface`; `T[]`;
`===`; `curly`; `x === undefined` checks; `strict-boolean-expressions` with
every nullable and non-boolean form off; exhaustive `switch` on unions
(`switch-exhaustiveness-check`, no `default`); `return await`; `void task()` to
start an async task from a sync callback, where the task handles its own
errors; kebab-case file names; `v`-flag regular expressions.

### Complexity limits (the `cyclop`/`gocognit`/`funlen` equivalents)

Complexity 15, cognitive complexity 15, depth 4, 60 lines and 40 statements per
function, 4 parameters, 3 nested callbacks, 3 nested calls, one call per `try`,
3 operators per condition, a duplicate string at most 3 times, one class per
file, and comment lines within the 100-column print width. The local plugin
wraps each limit so its message says how to fix it.

### Exclusion hygiene (zero inline directives)

- `linterOptions.noInlineConfig: true`: an `eslint-disable` comment does
  nothing, and `eslint-comments/no-use` reports it.
- `@ts-ignore`, `@ts-expect-error`, and `@ts-nocheck` are errors
  (`ban-ts-comment`).
- Test files drop only `no-magic-numbers`, the duplicate-string limit, and the
  callback nesting limits, as `_test.go` files do in Go. `no-floating-promises`
  and `no-unsafe-*` stay on.
- Every other exception is an `except([...files], { rule: reason })` entry in
  `eslint.config.ts`, where `Guardrail audit` reviews it.

## 4. Architecture Boundaries

`depguard` and `boundary_test.go` become two checks:

1. **dependency-cruiser** (`.dependency-cruiser.json`, run by
   `make test-boundary`) locks the module DAG: an `allowed` list per area
   (server code imports server modules, Node built-ins, and packages; browser
   code never imports server code or Node built-ins), plus forbidden rules for
   cycles, core importing adapters, and orphan modules. Every rule's `comment`
   names the fix.
2. **`boundary.test.ts`** (node:test, run in `make test-boundary`) checks what
   dependency-cruiser cannot:
   - every source module is listed in the boundary table, so a new module is a
     reviewed table change;
   - the capability allowlist repeats the lint bans (`child_process`, `vm`,
     `process.env`, output) as exact file paths;
   - zero suppressions anywhere: `eslint-disable`, `@ts-ignore`,
     `@ts-expect-error`, `@ts-nocheck`, `c8 ignore`, `istanbul ignore`,
     `Stryker disable`;
   - no `.js`, `.mjs`, or `.cjs` files;
   - each Dockerfile copies every module the entry point reaches.

knip (`make deadcode`) finds unused files, exports, and dependencies. The tools
package is its own knip workspace; tools the Makefile runs as binaries are
listed in `ignoreDependencies`.

## 5. Common Security & Correctness Fixes During Migration

- **Floating promises:** `await` it, or start it with `void task()` where `task`
  catches its own errors. In a server, every request ends in a response.
- **Outside data:** `const body: unknown = JSON.parse(text)`, then one parser.
  Turn network failures into values at the boundary (`{ ok: false, status: 0 }`)
  so callers have no `try`.
- **Timeouts:** `fetch` with `AbortSignal.timeout`; `server.requestTimeout`;
  `node:timers/promises` timers with a `signal`.
- **Body size:** count bytes while reading and answer 413 over the limit.
- **Prototype pollution:** `Map`, or objects from `Object.create(null)`, for
  keys that come from outside.
- **ReDoS:** `regexp/no-super-linear-backtracking` findings are rewritten, never
  excluded.
- **Open redirects:** `new URL(target, base)` and compare `origin`; reject
  anything else.
- **Path traversal:** `path.resolve(root, input)` must start with `root + sep`.
- **Secret comparison:** `crypto.timingSafeEqual` on equal-length buffers.

## 6. CI Uncommitted-Changes & Drift Gate

Finish the check job with `git status --porcelain` after `fmt-check`, the
installs, and any code generation, so a stale lockfile or generated file never
lands.
