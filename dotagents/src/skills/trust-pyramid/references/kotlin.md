# Kotlin / Android Guardrails Playbook

Kotlin counterpart of [go.md](go.md). Same five stages, same tiers. Proven
in a Gradle project that wraps a gomobile-generated `.aar`.

## 1. Tooling parity and supply chain

- Gradle wrapper with `distributionSha256Sum`.
- Version catalog (`gradle/libs.versions.toml`) for AGP, Kotlin, ktlint,
  detekt, and every library. SDK levels and JDK come from the shared pin
  file so they are not duplicated.
- `gradle/verification-metadata.xml` with SHA-256 for every artifact,
  generated with `--refresh-dependencies --write-verification-metadata
  sha256` so POMs, modules, and BOMs are all recorded. Prove it by zeroing
  one checksum and watching the build fail.
- `RepositoriesMode.FAIL_ON_PROJECT_REPOS` and content-filtered Google repo.
- Install the Android SDK and NDK through `scripts/tools.sh` into `.tools/`
  with a checksum-pinned command-line tools zip. The new `android` CLI
  (`android --no-metrics --sdk=<dir> sdk install ...`) replaces sdkmanager.
- Keep large temp output off a small tmpfs (`TMPDIR`, `GOTMPDIR`).

## 2. Compiler as a linter

- `allWarningsAsErrors = true` in every module.
- Explicit API mode in library modules.
- A pure JVM module for app-facing interfaces, so the compiler itself keeps
  Android and JSON libraries out of it.

## 3. Format and lint

- ktlint (`ktlint_official`, experimental rules), no baseline.
- detekt: `buildUponDefaultConfig`, `maxIssues: 0`, warnings as errors, no
  baseline. `ForbiddenImport` keeps generated packages inside the bridge's
  main source set.
- Caveat: detekt 1.23 cannot type-resolve Kotlin 2.4 metadata, so
  `ForbiddenMethodCall` and other type-resolved rules are inert. Enforce
  those bans in the architecture test until detekt 2 is stable.
- Android Lint: `checkAllWarnings`, `warningsAsErrors`, `abortOnError`,
  test sources included, no baseline. Disable only network-dependent
  version checks (`GradleDependency`, `NewerVersionAvailable`,
  `AndroidGradlePluginVersion`) so results stay deterministic.

## 4. Architecture tests (counterpart of `boundary_test.go`)

A JVM test-only `:architecture` module whose JUnit test scans every module:

- Only `bridge/src/main` may reference the generated package, by import or
  fully qualified name.
- The API module imports no `android.*` or `org.json`.
- Only the bridge module's build file depends on the `.aar`.
- No `@Suppress`, `@file:Suppress`, `@SuppressLint`, `@SuppressWarnings`,
  `ktlint-disable`, `@Ignore`, `@Disabled`, `Assume.`, `println(`, `!!`.
- Build banned tokens from string pieces so the test never matches itself.

## 5. Bypass markers (no-bypass scan and guardrail alarm)

Code: `@Suppress`, `@SuppressLint`, `@SuppressWarnings`, `ktlint-disable`,
`@Ignore`, `@Disabled`, `Assume.`.
Build config: `baseline`, `ignoreFailures`, `abortOnError = false`,
`warningsAsErrors = false`, `allWarningsAsErrors.set(false)`,
`maxIssues: [1-9]`, `<trusted-artifacts>`, lenient or off dependency
verification.

Protected paths: every `*.gradle.kts`, `gradle.properties`, `gradle/`
(catalog, verification metadata, wrapper), `gradlew*`, detekt config,
`.editorconfig`, the architecture module, and Robolectric config.

## 6. Tests

- Robolectric tests for the JSON contract both ways and adapter behavior,
  against an internal fake seam so no native library loads.
- Nightly: an instrumented smoke test on an emulator (KVM on Linux
  runners) that drives the real `.aar` through the public bridge API.
- Cross-compile the Go side for every Android ABI word size
  (`GOARCH=arm`, `386`) in PR CI. A 64-bit-only `go build` misses
  `int` overflows that break the 32-bit ABIs.
