# Complete Skill Catalog (38 Skills)

All 38 skills in `dotagents/src/skills/` are enabled for model discovery, split into **17 Auto** (loaded when the task matches) and **21 Explicit-trigger** (guarded by tight `"Trigger this only if the user says ..."` descriptions instead of `disable-model-invocation: true`).

---

## 1. Frame, Explore & Specify

| Skill | Mode | Purpose | When to use / not use | Feeds into |
| :--- | :--- | :--- | :--- | :--- |
| **[lock-in](../src/skills/lock-in/SKILL.md)** | Explicit-trigger | Teaches 8–12 ranked expert terms + 2–3 neighboring fields from real code/files with verified citations, then rewrites your description. | Use when an idea feels fuzzy and sharper terminology unlocks established patterns. Not for writing code. | `refine`, `principles/references/glossary.md` |
| **[try-this](../src/skills/try-this/SKILL.md)** | Explicit-trigger | Zero-ceremony throwaway spikes under `.operate/spike/`: plain HTML logic demo, 3-layout UX vibe check (`← / →`), or isolated Go/backend spike. | Use to settle one concrete question in 5 minutes. Never merge spike code into `main`. | `refine`, `ui-design`, `architect` |
| **[refine](../src/skills/refine/SKILL.md)** | Explicit-trigger | Read-only, platform-agnostic drafting aid: inspects the repo when present, deepens scope without bloating it, flags vague criteria, drafts multiline `GIVEN / WHEN / THEN` criteria and edge cases. | Use before building or pasting into Jira/GitHub/Linear. Skip if criteria are already solid and testable. | `deliver`, `operate`, any issue tracker |
| **[messaging-architecture](../src/skills/messaging-architecture/SKILL.md)** | Explicit-trigger | Shapes an audience-first narrative before writing slides, diagrams, talk tracks, or documents. | Use before major talks, RFCs, or launch docs. Not for routine code tasks. | `readme-writing`, `human-writing` |

**Example prompts:**
- `/lock-in Look at internal/scheduler and help me name what we are building.`
- `/try-this Build an HTML logic demo for our job retry and lease expiration states.`
- `/refine Inspect internal/auth and draft acceptance criteria for password reset.`

---

## 2. Design & Architecture

| Skill | Mode | Purpose | When to use / not use | Feeds into |
| :--- | :--- | :--- | :--- | :--- |
| **[architect](../src/skills/architect/SKILL.md)** | Auto | Sketches package DAG, core types, interfaces, error contracts, and call sites before writing implementation bodies. | Use before non-trivial features, new packages, or multi-file refactors. Gates BIG decisions and narrow guardrail exceptions. | `operate`, `deliver`, `docs/adr/` |
| **[go-library-dx](../src/skills/go-library-dx/SKILL.md)** | Auto | Designs and reviews Go library public APIs by writing call sites first, plus backend/driver parity rules. | Use for published Go modules (`bkit`). Not for internal app glue. | `architect`, `operate` |
| **[royale](../src/skills/royale/SKILL.md)** | Explicit-trigger | Spawns 2–3 isolated competing candidates on the default model, scores against a hidden rubric with an unanchored judge, picks a base, grafts best ideas by hand, and verifies. | Use for high-stakes novel design/API/architecture choices where one attempt would lock in the wrong shape. Too heavy for routine tickets. | `architect`, `deliver` |
| **[state-machine-analysis](../src/skills/state-machine-analysis/SKILL.md)** | Auto | Discovers and documents explicit and implicit Go state machines, transitions, recovery paths, and coverage gaps. | Use on complex Go lifecycles and workflows before modifying or formally verifying them. | `prove`, `architect` |
| **[relational-row-claims](../src/skills/relational-row-claims/SKILL.md)** | Explicit-trigger | Claim columns, indexing, and locking SQL patterns for workers claiming rows from relational tables. | Use when designing DB-backed job queues, pollers, or batch claim workers. | `prove`, `operate` |
| **[ux-design](../src/skills/ux-design/SKILL.md)** | Auto | Adaptive discovery interview, confirmed brief, and iterative UX/flow mockups (Figcraft or isolated HTML). | Use for real UX flows, hierarchy, and navigation design. Use `try-this` for 5-minute vibe checks. | `ui-design` |
| **[ui-design](../src/skills/ui-design/SKILL.md)** | Auto | Full 7-step visual design system: discovery, `brief.md`, `:root` tokens, grayscale directions, hi-fi `design.html`, and screenshot critique. | Use when turning a confirmed direction into a polished, pixel-checked UI design. | `deliver`, `operate` |

**Example prompts:**
- `/royale Compare 3 designs for the plugin config loader API and graft the cleanest one.`
- `Use architect to sketch the package boundaries and error types before we implement webhooks.`

---

## 3. Orchestration, Execution & Core Standards

| Skill | Mode | Purpose | When to use / not use | Feeds into |
| :--- | :--- | :--- | :--- | :--- |
| **[deliver](../src/skills/deliver/SKILL.md)** | Explicit-trigger | High-level autonomous feature orchestrator (1–10 tickets): complexity triage, hostile-repo audit, `architect`, parallel `operate` workers via `.operate/`, integrated verification, GitHub Stacked PRs, and 3-gate systemic findings. | Triggered explicitly by Brian for full features. Never auto-invoked. | PR / Stacked PRs, `~/.agents/systemic-findings.md` |
| **[operate](../src/skills/operate/SKILL.md)** | Auto | Ground-level ticket operator executing one bounded ticket with uniform behavior on the default harness model; asks questions on real ambiguity, verifies behavior, and logs deferred checks. | Used directly on 1 ticket or dispatched by `deliver` per ticket. | `deliver` or standalone PR |
| **[principles](../src/skills/principles/SKILL.md)** | Auto | Brian's 10 core engineering principles from `breadboard` and `bkit` plus shared [`glossary.md`](../src/skills/principles/references/glossary.md). | Guides everyday engineering decisions across all tasks. | Every build & review skill |
| **[programming](../src/skills/programming/SKILL.md)** | Auto | Tech stack, package managers (`npm`, `uv`, Go stdlib-first), raw SQL (no ORMs), OTel, and coding standards. | Applies across general software engineering tasks. | `operate`, `deliver` |
| **[docker-patterns](../src/skills/docker-patterns/SKILL.md)** | Auto | Docker and Docker Compose conventions: exact image pins, multi-stage builds, health checks, resource limits (`mem_limit`/`cpus`), restart policy. | Applies to any `Dockerfile` or `compose.yml` work. | `operate`, `deliver` |

**Example prompts:**
- `/deliver Implement the refined spec below as Stacked PRs if needed.`
- `Use operate to fix the open-redirect bug in internal/web/auth.go.`

---

## 4. Verification, Review & Proof

| Skill | Mode | Purpose | When to use / not use | Feeds into |
| :--- | :--- | :--- | :--- | :--- |
| **[red-team](../src/skills/red-team/SKILL.md)** | Auto | Unanchored adversarial review attacking correctness, concurrency, security, and guardrail honesty; only findings proven by runnable evidence or exact spec contradiction survive. | Use before shipping important changes or as `deliver`'s independent review gate. | Fix round or PR approval |
| **[what-breaks](../src/skills/what-breaks/SKILL.md)** | Auto | Traces callers, build tags, persisted state, wire formats, and library API compatibility outside the diff and proves safety by running real checks. | Use before merging shared-code refactors or risky diffs. | `deliver`, `operate` |
| **[verify-app](../src/skills/verify-app/SKILL.md)** | Auto | Generates and audits a project-local runtime verification skill (`.agents/skills/verify-<app>/`), feature map, and reusable live CLI/API/Playwright driver. | Use when a repo lacks scripted live verification or when keeping an existing verification harness truthful. | `deliver`, `operate` |
| **[prove](../src/skills/prove/SKILL.md)** | Explicit-trigger | Creates and maintains project-local formal verification (TLA+/TLC or domain-fit verifiers) with mutation-tested invariants, pinned tooling, and Mermaid shortest-bug-path reports. | Use on high-cost concurrency, retries, leases, and row-claim state machines where tests miss subtle interleavings. | Project-local formal check + `make prove-*` |
| **[sus](../src/skills/sus/SKILL.md)** | Explicit-trigger | Hostile acceptance of incoming PR comments, reviews, or external opinions: assumes every claim is incorrect until proven against real code/tests; outputs a 5-bucket verdict table and calm replies. | Use whenever reviewing PR comments or external feedback before agreeing to changes. Read-only until Brian approves. | Selective fixes + copy-pasteable PR replies |

**Example prompts:**
- `/sus Review and respond to all PR comments on #42.`
- `/prove Model-check the worker lease renewal and row-claim flow in internal/queue.`

---

## 5. Guardrails, Hygiene & Systemic Learning

| Skill | Mode | Purpose | When to use / not use | Feeds into |
| :--- | :--- | :--- | :--- | :--- |
| **[trust-pyramid](../src/skills/trust-pyramid/SKILL.md)** | Explicit-trigger | 7-wave Go and TypeScript repo hardening: pinned tools, explicit deny-by-default `golangci-strict.yml` or the `ts-strict` ESLint registry (React TSX profile included), AST `boundary_test.go` or dependency-cruiser, tamper-evident `guardrails.yml`, contract/property/fuzz/integration/mutation/E2E tests. | Use when hardening a repo toward high-trust autonomous throughput. | Repo CI, `Makefile`, `.golangci.yml`, `eslint.config.ts` |
| **[correct](../src/skills/correct/SKILL.md)** | Auto | Turns any recurring mistake or review correction into the lowest deterministic check (`architecture -> types -> lint -> test -> docs last`) and proves it fails on the real past mistake. | Use whenever Brian corrects an agent or a bug slips through review. | Repo linters, AST tests, regression tests |
| **[no-comments](../src/skills/no-comments/SKILL.md)** | Auto | Strips slop, restatement, stale notes, and workaround-justifying comments from diffs; encodes real invariants claimed in comments into types, lints, or tests. | Use before opening a PR or cleaning up agent-generated code. | Clean diff before `red-team` |
| **[no-prose](../src/skills/no-prose/SKILL.md)** | Explicit-trigger | Audits `AGENTS.md`, rules, and repo skills; pushes enforceable prose down into deterministic checks and cuts bloated or stale instructions. | Use periodically when instruction files grow bloated or agents ignore written rules. | Slimmer `AGENTS.md` + new checks via `correct` |
| **[reflect](../src/skills/reflect/SKILL.md)** | Explicit-trigger | Delayed batch review of `~/.agents/systemic-findings.md` (weekly/bi-weekly) or active-session mining to route recurring systemic patterns into `correct`, `trust-pyramid`, skills, or `glossary.md`. | Run periodically on Brian's schedule — never mid-feature. | `dotagents` & guardrail upgrades |

**Example prompts:**
- `/trust-pyramid Audit this Go (or TypeScript) repo and give me the phased migration plan.`
- `/reflect Review ~/.agents/systemic-findings.md and propose upgrades for repeated gaps.`
- `/no-prose Audit this repo's AGENTS.md and move enforceable rules into .golangci.yml.`

---

## 6. Comprehension, Writing & Communication

| Skill | Mode | Purpose | When to use / not use | Feeds into |
| :--- | :--- | :--- | :--- | :--- |
| **[explain](../src/skills/explain/SKILL.md)** | Auto | Evidence-backed runtime walkthroughs (`how`: flow, ownership, boundaries) and design archaeology (`why`: ADRs, git history, trade-offs) citing exact `file:line` and commit SHAs. | Use before editing unfamiliar code or deciding where new code belongs. | `architect`, `operate`, `refine` |
| **[human-writing](../src/skills/human-writing/SKILL.md)** | Auto | Removes AI writing tells (em dashes, semicolons, filler, vague hype, ownership framing, *"not X, it's Y"* contrasts) and rewrites prose into plain, direct English. | Use when drafting or polishing docs, READMEs, ADRs, PR descriptions, and commit messages. | Docs, PRs, `sus` replies |
| **[readme-writing](../src/skills/readme-writing/SKILL.md)** | Auto | Writes or rewrites a project `README.md` in Brian's fixed house style (centered HTML header, icon, two-tone badges, CTA, hero screenshot) and checks it visually. | Use when creating or overhauling a repository's front door. | `README.md`, `docs/brand/` |
| **[asd-ste100](../src/skills/asd-ste100/SKILL.md)** | Explicit-trigger | Rewrites technical or agent-facing English using ASD-STE100 Simplified Technical English rules to remove ambiguity. | Use for error messages, tool descriptions, or inter-agent instructions where misparsing has a cost. Not for creative or marketing copy. | Unambiguous technical prose |
| **[yo](../src/skills/yo/SKILL.md)** | Explicit-trigger | Read-only plain-English catch-up (in `dude`'s voice) summarizing what changed and laying out every waiting BIG decision with enough context to decide from one reply. | Use when stepping back into a chat, branch, or `deliver` run. | Brian's next decision |
| **[dude](../src/skills/dude/SKILL.md)** | Explicit-trigger | Restates the last message simply and concisely in plain human language with zero jargon. | Use whenever an agent's reply is overly dense or jargon-heavy. | Immediate clarity |

**Example prompts:**
- `/yo`
- `/dude`
- `Use explain to walk through how auth middleware validates tokens and why it was built that way.`

---

## 7. Repository Foundations, Infra & Domain Utilities

| Skill | Mode | Purpose | When to use / not use | Feeds into |
| :--- | :--- | :--- | :--- | :--- |
| **[project-foundations](../src/skills/project-foundations/SKILL.md)** | Explicit-trigger | Interviews Brian and lays language-agnostic repo foundations: `AGENTS.md`, `docs/adr/`, `LICENSE`, `.gitignore`, `.gitattributes`, `CODEOWNERS`, project skills, optional APM, and `README.md`. | Use when initializing a new repo or filling foundation gaps. | `project-bootstrapping`, `trust-pyramid` |
| **[project-bootstrapping](../src/skills/project-bootstrapping/SKILL.md)** | Explicit-trigger | Scaffolds new projects: Go APIs from `bkit-api-template` + BKit ecosystem (`bconfig`, `bdb`, `bkv`, `btelemetry`, `bsuite`, `brun`, `baccess`, `objex`), JS/TS (`npm`), Python (`uv`). | Use when creating a new codebase or picking core libraries. | `trust-pyramid`, `deliver` |
| **[infrastructure-and-networking](../src/skills/infrastructure-and-networking/SKILL.md)** | Explicit-trigger | Guidelines for deploying, managing, and securing servers, networks, Traefik/Keycloak, and self-hosted services. | Use for homelab or server/network architecture and deployment tasks. | Infra configs & runbooks |
| **[decommissioning](../src/skills/decommissioning/SKILL.md)** | Explicit-trigger | Safe step-by-step teardown procedures for infrastructure, services, databases, and networks. | Use when retiring or deleting services/infra to avoid orphaned resources or outages. | Clean teardown |
| **[interview-drill](../src/skills/interview-drill/SKILL.md)** | Explicit-trigger | Adds, lists, picks, updates, and deletes coding problem cards in the Mochi "Interview LeetCode / Problems" deck through a bundled script. | Use for `Interview LeetCode / Problems` cards only. Not for other Mochi decks. | Mochi cards |
| **[market-recap](../src/skills/market-recap/SKILL.md)** | Explicit-trigger | Full chat recap and six-page LaTeX PDF covering S&P 500/Nasdaq/Dow moves, movers, breaking news, inflation, Fed rate/calendar, and recession checklist with a yes/no verdict. | Use only when explicitly asking for a market/macro brief. | Chat and PDF |
