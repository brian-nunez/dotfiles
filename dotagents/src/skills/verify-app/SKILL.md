---
name: verify-app
description: >-
  Generate or audit a project-local runtime verification skill, feature map,
  and reusable driver script/CLI so agents verify live application behavior
  (CLI, HTTP API, web UI, MCP) with real artifacts instead of proxies. Use when
  a repo lacks scripted live verification or when keeping an existing
  verification skill honest after code changes.
---

# Verify App (Runtime Verification & Feature Map)

Unit tests prove parts in isolation; runtime verification proves the real
compiled app behaves as a user experiences it. This skill builds (and
maintains) a project-local verification harness that any agent — in Copilot
Desktop, Codex Desktop, or Antigravity Desktop — can run deterministically.

## Mode selection

- **Create mode:** The repo has no `.agents/skills/verify-*/SKILL.md` yet.
- **Maintain mode:** One exists and needs to be reconciled against recent
  changes so the feature map and driver stay truthful.

## 1. Survey real user-facing surfaces

Inspect the repository before writing anything:
- Entry points: binaries (`cmd/`), CLI subcommands, HTTP routes, web UI views,
  MCP/RPC endpoints, background workers.
- Boot requirements: env/config, local containers (`compose.yml`), seeded
  fixtures, ports, health checks, and teardown/cleanup commands.
- Existing smoke or E2E scripts (`scripts/e2e.sh`, `tests/e2e/`, `Makefile`).

## 2. Build (or reconcile) the feature map

Create or update a concise feature map (e.g., `docs/feature-map.md` or inside
`.agents/skills/verify-<app>/references/feature-map.md`) that maps every
user-facing feature to:
- **Plain-English name** (shared vocabulary between Brian and agents)
- **Entry point** (CLI command, URL route, UI element, or MCP tool)
- **Source owner** (`file:line` / package)
- **Observable proof** (exact output, HTTP status/headers, DOM state, or
  artifact that proves it works)

Verify every entry against the live source — never invent or leave stale rows.

## 3. Build a reusable, testable driver

Avoid brittle, token-heavy ad-hoc clicking or one-off shell chains. Put the
verification procedure in a small, deterministic script/CLI wired into
`Makefile` (e.g., `make verify-live` or `make test-e2e`):

- **Boot cleanly** against a throwaway workspace/port (`t.TempDir()` / `mktemp -d`),
  never mutating developer state.
- **CLI / API / MCP apps:** Invoke the real compiled binary, assert exit codes,
  stdout/stderr hygiene, HTTP status/security headers, and JSON schemas.
- **Web UI apps:** Use a thin Playwright/CDP script (deps isolated under
  `tests/e2e/` and gitignored) that navigates every critical route, exercises
  key interactions, captures screenshots for visual evidence, and asserts
  **zero console errors and zero uncaught page errors**.
- **Always clean up** processes, temp directories, and containers in a `trap`
  and assert zero leaked resources on exit.

## 4. Write the project-local skill

Create `.agents/skills/verify-<app>/SKILL.md` with:
- Exact prerequisite and boot commands
- Pointer to the feature map
- Exact driver commands and what evidence to capture (logs, outputs,
  screenshots)
- Explicit **Done when** criteria (pass/fail signals)
- Pointer to `AGENTS.md` (register the skill there if missing)

## 5. Prove it live

Run the new or updated driver against the real built application end to end:
- Confirm every feature in the map exercises real code paths.
- Inspect the produced artifacts (exit codes, logs, screenshots) — never
  declare done from "the script compiled."
- In **Maintain mode**, report every drift item fixed (stale route, renamed
  command, missing assertion) and any real app bug uncovered (classified via
  `trust-pyramid`'s findings protocol).
