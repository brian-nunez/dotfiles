# Swift Guardrails Playbook

Swift counterpart of [go.md](go.md). Same five stages, same tiers. Proven in
a Swift package that wraps a gomobile-generated framework.

## 1. Tooling parity

- Pin the Swift toolchain and SwiftLint in the same file as the other pins
  (e.g. `make/development.mk`), and run both only through `scripts/tools.sh`.
- `swift format` ships with the toolchain, so pinning Swift pins the
  formatter.
- On Linux, run Swift in the official image (`swift:<version>-noble`) with
  the repo mounted at the same relative working directory.
- SwiftLint on Linux: the static binary has SourceKit compiled out and
  silently skips `custom_rules`. Run the dynamic `swiftlint` from the same
  release zip inside the Swift image instead. Verify by planting a violation
  of a custom rule and watching it fail.
- macOS CI: pick the installed Xcode whose `swift --version` matches the pin
  exactly (`scripts/select-xcode.sh`), fail otherwise.
- Pin the SwiftLint release zip by SHA-256 like any other downloaded tool.

## 2. Compiler as a linter

In `Package.swift`, for every target:

- `swiftLanguageModes: [.v6]` (complete concurrency checking).
- `.treatAllWarnings(as: .error)`.
- Upcoming features `ExistentialAny`, `InternalImportsByDefault`,
  `MemberImportVisibility`.
- `internal import <GeneratedModule>` in the one wrapper target, so the
  compiler rejects any generated type in its public API.

## 3. Format and lint

- `swift format lint --strict -r Package.swift Sources Tests` with a
  repo-root `.swift-format`: doc comments on public declarations, no force
  unwrap/try, no implicitly unwrapped optionals, early exits, ordered
  imports.
- `swiftlint lint --strict --no-cache` with a repo-root `.swiftlint.yml`:
  broad opt-in rules, `force_cast`/`force_try`/`force_unwrapping`/
  `implicitly_unwrapped_optional` as errors, `missing_docs` for public API.
  Leave layout to swift-format so the tools never disagree.
- `custom_rules` for import boundaries and banned calls (`print`, `NSLog`,
  `fatalError`, `preconditionFailure` in Sources).

## 4. Architecture tests (counterpart of `boundary_test.go`)

A Swift Testing target that scans the package sources via `#filePath`:

- Only the wrapper target may import the generated module, and only with
  `internal` or narrower access. Text scan, so `#if false` blocks and
  `@preconcurrency import struct X.Y` are caught too.
- Per-target module import allowlists.
- No bypass markers anywhere in the package.
- No `print(`, `fatalError(`, `try!`, `as!` in library sources.
- No `@unchecked Sendable` or `nonisolated(unsafe)` outside the one wrapper
  of a thread-safe foreign object.
- Build banned marker strings from two halves so the test file never
  matches its own patterns.

## 5. Bypass markers (no-bypass scan and guardrail alarm)

`swiftlint:disable`, `swiftlint:enable`, `swift-format-ignore`, `XCTSkip`,
`.disabled(`, `.enabled(if`, `withKnownIssue`, `@unchecked Sendable`,
`nonisolated(unsafe)`.

Protected paths: `.swiftlint.yml`, `.swift-format`, `Package.swift`, the
platform Makefile, and the architecture test target.

## 6. Tests

- Contract tests for every JSON payload crossing the Go boundary, including
  null and missing fields and malformed input.
- Fakes for every app-facing protocol, so tests run on Linux without the
  generated framework.
- macOS-only smoke test of the real generated framework, run after
  rebuilding it from the Go binding package (`bind-check`).
- Nightly: the same smoke test on an iOS simulator (`xcodebuild test
  -destination id=<udid> -only-testing:<Target>`).
