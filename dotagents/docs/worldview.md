# Worldview & Mindset

To use `dotagents` well, you need the mental model behind it. Every skill in this repository exists to solve a specific failure mode of AI-assisted software engineering. Without this mindset, the skills look like a pile of markdown prompts. With it, they form one closed-loop system where code quality rises as volume goes up.

---

## 1. The Inverted Trust Pyramid

Code generation is cheap. **Verification is the bottleneck.** Automating a sloppy inner loop only produces more slop faster.

Trust does not come from longer prompts or hoping an agent remembers a rule. Trust comes from pushing enforcement as far down the stack as possible:

```mermaid
flowchart TD
    L1["1. Architecture & Types"]
    L2["2. Static Analysis & Security"]
    L3["3. Executable & Formal Tests"]
    L4["4. Tamper-Evident Guardrails"]
    L5["5. Prose & Human Review"]

    L1 --> L2 --> L3 --> L4 --> L5
```

1. **Architecture & Types (Base):** Package DAG, narrow APIs, core-first thin wrappers.
2. **Static Analysis & Security:** Explicit `golangci-lint` v2 (`default: none`), `depguard`, `forbidigo`, `govulncheck`, `deadcode`.
3. **Executable & Formal Tests:** Unit (`-race`), contract, property, fuzz, integration, mutation, live `verify-app`, and TLA+/TLC.
4. **Tamper-Evident Guardrails:** `CODEOWNERS`, `guardrail-check.sh`, zero `//nolint` or `t.Skip`.
5. **Prose & Human Review (Thin Tip):** `AGENTS.md`, skills, and human judgment on BIG decisions.

**The core rule:** Every time you correct an agent or a bug slips through review, do not add another paragraph to `AGENTS.md`. Push the fix down to the lowest deterministic layer using `correct`:

`Architecture -> Types -> Linter (whose error names the fix) -> Test -> Prose last`

---

## 2. Deny by Default, Loosen Narrowly

Most repositories start permissive and try to bolt on restrictions after bad patterns have already spread. That fails because **code is memory**: agents imitate whatever already exists in the codebase.

`dotagents` flips the default:

- **Maximum strictness by default.** Dangerous or boundary-crossing capabilities (`unsafe`, `os/exec`, `flag`, `math/rand`, `math/rand/v2`, `log`, `fmt.Print*`, `time.Sleep`, `http.DefaultClient`) are banned across the entire repository from day one.
- **Explicit allowlists over hidden defaults.** Linter configs (`golangci-strict.yml`) name every active linter explicitly (`default: none`) so upgrades and policy shifts stay visible in code review.
- **File- or folder-scoped exceptions only.** If a real use case needs a restricted package (for example, `os/exec` inside an `ffmpeg` wrapper, or `flag` inside `internal/cli/`), the agent justifies it to Brian and carves out **only that exact file or folder** on **only that rule**, with an inline comment explaining why.
- **Never weaken a guardrail project-wide.** Project-wide loosening is a review blocker (`red-team`).
- **Zero-suppression discipline.** Fix root causes in source. Never silence a failing check with `//nolint`, `//lint:ignore`, `#nosec`, or `t.Skip`.

---

## 3. Hostile-Repo Posture & the Non-Negotiable Floor

When `deliver` or `operate` enters a repository (personal or work), it treats the repository as **hostile**:

- Assume existing code may be sloppy, copy-pasted, untested, or missing guardrails.
- Never imitate an existing anti-pattern just because "that is how this repo already does it."
- Separate intentional contracts (`docs/design/`, `docs/adr/`, tests) from accidental slop.

**How `AGENTS.md` prevents bad repo rules from winning:**
Repository-local instructions may **tighten** standards or supply repo-specific facts (layout, commands, domain rules, approved narrow guardrail exceptions). They may **never weaken** Safety and Authorization, BIG Decision Ownership, Quality Floor, or core `principles`. When a repo's existing code or docs conflict with that floor, isolate new work cleanly and flag the conflict to Brian.

---

## 4. Two-Layer Autonomous Delivery & Uniform Operators

Feature delivery is split into two clean layers so neither skill bloats:

- **`deliver` (Feature Orchestrator, Explicit-trigger):** Owns a 1–10 ticket feature end-to-end. Triages complexity, audits the repo as hostile, locks architecture up front, decomposes work into a ticket DAG, dispatches `operate` workers through `.operate/`, reconciles deferred checks, verifies the integrated result, and ships clean PRs (or GitHub Stacked PRs where every PR independently passes CI).
- **`operate` (Ticket Operator, Auto):** Owns one bounded ticket on the ground.

**Why `operate` has zero caller branching:**
`operate` behaves identically every time it runs, regardless of whether Brian invoked it directly or `deliver` spawned it. If an operator changes behavior depending on who called it, workflow gaps hide in the gap between modes. Uniform behavior exposes real flaws immediately.

**Why operators are encouraged to ask questions:**
Silent guessing on genuine ambiguity produces expensive rework. Workers resolve all **everyday decisions** autonomously from `AGENTS.md`, `principles`, and repo docs, but are explicitly encouraged to ask when they hit real ambiguity, a spec-vs-code contradiction, or a **BIG decision**. `deliver` answers from skills and repo context and escalates to Brian only when it genuinely cannot determine the answer or the answer crosses a BIG decision.

---

## 5. Harness Independence (Zero Roster, Zero Vendor Lock-In)

You work across multiple environments (personal and work) and multiple desktop harnesses: GitHub Copilot Desktop, Codex Desktop, Antigravity Desktop, Claude Code, OpenCode, and T3 Code.

- **No model rosters.** Agents never pick model IDs, manage subscription budgets, or depend on harness-specific plugin APIs. Every agent and subagent runs on whatever default model the host harness provides.
- **Independence comes from fresh context, not model-ID micromanagement.** `red-team` and `royale` get independent judgment by spawning fresh, unanchored subagents that require runnable proof (`file:line`, command output, failing reproduction) rather than relying on hardcoded vendor lists.

---

## 6. Oracle Independence & Real Acceptance Proof

A test written by reading the implementation mirrors the implementation's bugs and stays green forever (the circular test).

- **Oracles come from documentation and specs**, never from the code under test. When code and docs disagree, that disagreement is a finding, not a reason to weaken the test.
- **CI green is not proof that the feature works.** Both `deliver` and `operate` require a **behavior-matched acceptance check**:
  - For CLI, HTTP/API, web UI, or MCP changes: run `verify-app` (or exercise the real built surface directly once when no driver exists) on the exact affected operation and assert its observable result. Simply starting a binary or loading a page is not enough.
  - For libraries: exercise the changed exported behavior through a real caller or contract test.
  - If a required acceptance check fails or cannot run, the work is **incomplete** and blocks a ready PR even if CI passes. Opening an incomplete draft PR requires explicit approval from Brian.

---

## 7. Delayed Systemic Reflection (3-Gate Filter)

Recording lessons after every task produces noisy micro-notes that nobody reads. Real systemic insight appears **over 1–2 weeks**, when the same guardrail gap surfaces across multiple runs and repositories.

Every `deliver` and `operate` run applies a strict **3-gate filter** before logging anything to `~/.agents/systemic-findings.md` (`None` is the normal, expected outcome):

1. **Systemic:** Applies across repos or prevents an entire failure class (missing linter rule, AST boundary hole, missing test layer, recurring guardrail bypass, or broken skill step) — never a project quirk or typo.
2. **Proven in this run:** Caused real rework, a caught defect, or a missed gate (never speculation).
3. **Actionable at a high-leverage layer:** Maps to a concrete edit in `trust-pyramid` / `golangci-strict.yml`, a `dotagents` skill, or `AGENTS.md`.

Brian runs `reflect` periodically (weekly or bi-weekly) over `~/.agents/systemic-findings.md` to spot repeated patterns, push fixes down via `correct`, and clear the inbox.

---

## 8. Hostile Skepticism Inside, Calm Prose Outside

Default agents are sycophantic: they agree with every PR comment and happily rewrite working code over misreads, scope creep, and style nitpicks.

`sus` flips that posture for incoming PR comments, reviews, and external opinions:
- **Inside:** Assume every claim is **incorrect** until verified against real `file:line`, specs, or tests. Classify into 5 buckets (`Incorrect`, `Valid — Fix Now`, `Valid — Acknowledge & Defer`, `Preference / Nitpick`, `Unclear`).
- **Outside:** Draft calm, factual, ego-free replies in plain direct English (`human-writing`). Never auto-post or edit code until Brian approves.

---

## 9. Why Half the Skills Use Explicit Trigger Phrases (`17 Auto`, `21 Explicit-trigger`)

Skills that carry high blast radius, pre-authorized git actions, heavy multi-wave migrations, throwaway spikes, or human-only workflows are still enabled for model discovery (no `disable-model-invocation: true`, which breaks invocation across harnesses), but use strict phrase triggers (`"Trigger this only if the user says '...'"`) so they never self-trigger on routine turns:

- **Explicit-trigger (`21`):** `asd-ste100`, `deliver`, `refine`, `try-this`, `royale`, `prove`, `trust-pyramid`, `no-prose`, `reflect`, `sus`, `yo`, `dude`, `lock-in`, `project-foundations`, `project-bootstrapping`, `messaging-architecture`, `relational-row-claims`, `infrastructure-and-networking`, `decommissioning`, `interview-drill`, `market-recap`.
- **Auto (`17`):** Day-to-day engineering standards and bounded execution helpers (`principles`, `programming`, `operate`, `architect`, `go-library-dx`, `explain`, `no-comments`, `human-writing`, `correct`, `red-team`, `what-breaks`, `verify-app`, `docker-patterns`, `readme-writing`, `state-machine-analysis`, `ux-design`, `ui-design`).

Explicit-trigger skills are also excluded from `operate/references/skills.md` so workers never self-trigger them mid-ticket.
