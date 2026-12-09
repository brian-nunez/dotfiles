# Shared Glossary (Meaning & Intent)

A living glossary of terms Brian uses across `AGENTS.md` and `dotagents`
skills. Update this file whenever a new recurring term or distinction is
established so every agent across Copilot, Codex, Antigravity, Claude, and
T3 interprets Brian's intent the same way.

| Term | Exact meaning in Brian's workflow |
| :--- | :--- |
| **Funnel** | Every task or feature flows through one predictable, converging pipeline where each stage narrows risk and hands structured output to the next (`refine` -> `deliver` -> `architect` -> `operate` workers -> `red-team`/`what-breaks`/`verify-app` -> Stacked PRs -> 3-gate Systemic Findings -> delayed `reflect` -> `correct`). No ad-hoc skipping or parallel conflicting workflows. |
| **Deliver** | The high-level autonomous feature orchestrator (`deliver` skill). Owns complexity triage across 1–10 tickets, hostile-repo audit, upfront architecture, dispatching/answering `operate` workers, integrated verification, Stacked PRs, and 3-gate Systemic Findings. |
| **Operate** | The ground-level ticket/task operator (`operate` skill). Owns executing one bounded ticket cleanly with uniform behavior — asking questions when genuinely unsure, applying `principles`, stripping slop comments (`no-comments`), and proving the ticket passes all checks. |
| **Hostile Repo** | Default posture for `deliver`: assume existing code in a repository may be sloppy, copy-pasted, missing guardrails, or poorly written. Never blindly imitate existing anti-patterns; verify against `principles`, `trust-pyramid`, and specs. |
| **BIG Decision** | A material, costly-to-reverse decision reserved strictly for Brian: system boundaries, data schemas/migrations/destructive ops, public API/contract breaks, auth/security policy, narrow guardrail exceptions (`os/exec`, `flag`, etc.), direct dependencies, and merging/deploying. |
| **Everyday Decision** | Reversible implementation details, internal naming/structure, routine test design, and conventions already answered by `principles`, `AGENTS.md`, or repo docs. Agents own these autonomously without pausing to ask. |
| **Stacked PRs** | Splitting a large feature into a chain of GitHub PRs at logical boundaries (e.g., 1. core foundation + tests -> 2. base functionality + tests -> 3. regression/integration tests -> 4. CI/guardrails) where every PR in the stack independently passes all CI checks. |
| **Deny by Default / Narrow Exception** | Start every repo at maximum guardrail strictness (`unsafe`, `os/exec`, `flag`, `math/rand*`, `log`, `fmt.Print*`, etc. banned repo-wide). Never loosen a rule project-wide; justify any real exception to Brian and scope it to the exact file or folder. |
| **Zero-Suppression** | Fix root causes in source. Never silence a linter or test with `//nolint`, `//lint:ignore`, `#nosec`, or `t.Skip`. |
| **Oracle Independence** | Test expectations come from documentation, godoc, or specs — never from reading the implementation. A disagreement between docs and code is a finding, not a reason to weaken the test. |
| **Systemic Finding (3-Gate)** | A high-leverage guardrail, linter, boundary, test-layer, or skill gap that (1) applies across repos / an entire failure class, (2) was proven in the current run, and (3) is actionable at a deterministic or skill layer. Appended to `~/.agents/systemic-findings.md` for delayed batch reflection (`reflect`). Small or project-specific items are never logged. |
