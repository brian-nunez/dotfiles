# The Funnel & Ordering

Work in `dotagents` flows through **one converging funnel**. Every stage narrows ambiguity and risk before handing structured output to the next stage. You can enter at any stage depending on how clear the problem already is, and every skill also works independently when you only need one pass.

---

## 1. The End-to-End Engineering Funnel

```mermaid
flowchart TD
    subgraph S1["1. Frame & Explore (Optional)"]
        direction LR
        LOCK["lock-in"] --> REF["refine"]
        TRY["try-this"] --> REF
    end

    subgraph S2["2. Orchestrate & Shape"]
        direction LR
        DEL["deliver"] --> EXP["explain"] --> ARC["architect"] --> BIG{"BIG decision?"}
        BIG -- "Yes" --> BRIAN["Brian"]
    end

    subgraph S3["3. Execute Tickets"]
        direction LR
        OP["operate"] --> PRIN["principles"] --> NOC["no-comments"]
    end

    subgraph S4["4. Verification Gate"]
        direction LR
        RED["red-team"] --> WB["what-breaks"] --> LIVE["Live acceptance"] --> CI["Local CI"]
    end

    subgraph S5["5. Ship, Defend & Harden"]
        direction LR
        PR["PR / Stacked PRs"] --> SUS["sus"]
        PR --> INBOX["3-Gate Findings"] --> REFL["reflect"] --> CORR["correct"]
    end

    S1 --> S2 --> S3 --> S4 --> S5
```

### Reading the order
- **Before coding (`lock-in` -> `try-this` -> `refine`):** Use `lock-in` when an idea feels fuzzy and needs expert terminology. Use `try-this` when one concrete logic, UX vibe, or Go API question is faster to test in 5 minutes of throwaway code than to debate on paper. Use `refine` to turn raw text or a real repo component into falsifiable `GIVEN / WHEN / THEN` criteria and open questions.
- **Orchestrating a feature (`deliver`):** Brian invokes `deliver` manually for 1–10 ticket features. It runs a hostile ground-truth audit, uses `explain` + `architect` (or `go-library-dx`), stops only for BIG decisions, and dispatches `operate` workers per ticket.
- **Executing one ticket (`operate`):** Runs identically whether invoked directly by Brian or dispatched by `deliver`. Uses `principles`, asks questions on real ambiguity, strips slop with `no-comments`, runs `what-breaks`, and proves behavior.
- **Verifying & shipping:** Nothing ships as a ready PR until `red-team` reads PASS, `what-breaks` is green, every behavior-matched acceptance check and deferred worker check is closed, and local CI passes. If a required check fails or cannot run, work stays incomplete (ask Brian explicitly before opening a draft PR).
- **After the PR opens:** Use `sus` on incoming PR review comments. Over 1–2 weeks, run `reflect` on `~/.agents/systemic-findings.md` and push recurring failure classes down with `correct`, `trust-pyramid`, or `no-prose`.

---

## 2. Decision Ownership Flow

Every agent follows the same decision split defined in [`src/AGENTS.md`](../src/AGENTS.md):

```mermaid
flowchart LR
    Q["Hit decision"] --> D1{"BIG boundary?"}
    D1 -- "Yes" --> ESC["Escalate to Brian"]
    D1 -- "No" --> D2{"Clear from repo & principles?"}
    D2 -- "Yes" --> AUTO["Decide & log"]
    D2 -- "No" --> ASK["Ask caller"]
```

**BIG boundaries** always stop and escalate to Brian: system boundaries, DB/schemas/migrations, public APIs/contracts, auth/security, narrow guardrail exceptions, direct dependencies, and merging/deploying. Everyday decisions are logged in `.operate/decisions.md` without pausing.

---

## 3. The `.operate/` Handoff Lifecycle

`deliver` and `operate` pass structured state through `.operate/` inside the repo root (specified in [`workspace.md`](../src/skills/operate/references/workspace.md)) so workers stay isolated and context windows stay lean:

```mermaid
sequenceDiagram
    participant D as deliver (Orchestrator)
    participant FS as .operate/ (git-excluded)
    participant W as operate (Worker)
    participant R as red-team (Fresh Reviewer)

    D->>FS: Add .operate/ to .git/info/exclude
    D->>FS: Write plan.md + briefs/<ticket-id>.md
    D->>W: Dispatch ticket with brief path
    W->>FS: Read brief, append decisions.md
    W->>FS: Write reports/<ticket-id>.md (incl. Unverified / Deferred)
    W-->>D: Short summary (or ask question)
    D->>R: Unanchored review (no hunches shared)
    R->>FS: Write reviews/r1-red-team.md (proof-only)
    D->>FS: Reconcile all deferred checks + run live/CI gates
    D->>FS: rm -rf .operate/ & remove .git/info/exclude line
    D-->>D: Commit, push, open PR (or Stacked PRs)
```

**Mandatory hygiene:** `.operate/` is listed in `.git/info/exclude` (never tracked `.gitignore`) and deleted completely before committing or opening any PR.

---

## 4. Choosing Between Overlapping Design & Exploration Skills

Four skills touch exploration and design. Pick by **ceremony vs. speed**:

```mermaid
flowchart LR
    START["Explore idea or UI"] --> Q1{"5-min spike?"}
    Q1 -- "Yes" --> TRY["try-this"]
    Q1 -- "No" --> Q2{"Competing tries?"}
    Q2 -- "Yes" --> ROY["royale"]
    Q2 -- "No" --> Q3{"Flow or polish?"}
    Q3 -- "UX flow" --> UX["ux-design"]
    Q3 -- "Visual system" --> UI["ui-design"]
    UX --> UI
```

- **`try-this` (Explicit-trigger):** Throwaway HTML logic demo, 3-layout HTML vibe check, or `.operate/spike/` Go runnable to answer one question fast.
- **`royale` (Explicit-trigger):** 2–3 competing parallel attempts scored by an unanchored judge, then hand-grafted.
- **`ux-design` (Auto):** Discovery interview, confirmed brief, and UX/flow mockups.
- **`ui-design` (Auto):** Design tokens, grayscale directions, high-fidelity HTML, and screenshot critique.

---

## 5. End-to-End Recipes (How You Actually Use This)

### Recipe A: Brand-new repository from zero to high trust
1. `project-foundations` (Explicit-trigger) — lays `AGENTS.md`, `docs/adr/`, `LICENSE`, `.gitignore`, `.gitattributes`, `CODEOWNERS`, `README.md`.
2. `project-bootstrapping` (Explicit-trigger) — scaffolds Go API (`bkit-api-template` + BKit ecosystem) or JS/Python baseline.
3. `trust-pyramid` (Explicit-trigger) — installs pinned tooling, explicit `golangci-strict.yml` (Go) or the `ts-strict` ESLint registry (TypeScript, plus the React TSX profile), architecture boundary checks, tamper-evident `guardrails.yml`, and testing layers.
4. `verify-app` (Auto) — creates `.agents/skills/verify-<app>/SKILL.md`, feature map, and reusable live smoke driver.

### Recipe B: Fuzzy idea to merged multi-ticket feature
1. `lock-in` *(optional, Explicit-trigger)* — sharpen domain vocabulary if the problem feels vague.
2. `try-this` *(optional, Explicit-trigger)* — 5-minute HTML logic demo, 3-layout vibe check, or `.operate/spike/` Go test to settle an uncertain choice.
3. `refine` *(Explicit-trigger)* — inspect the repo read-only and generate `GIVEN / WHEN / THEN` criteria, edge cases, open questions, and verification oracle.
4. `deliver` *(Explicit-trigger)* — pass the refined spec; let it funnel through `architect` -> `operate` workers -> `red-team` -> `what-breaks` -> live proof -> GitHub Stacked PRs.
5. `yo` *(Explicit-trigger, anytime mid-run)* — plain-English catch-up on what changed and what waits on you.
6. `sus` *(Explicit-trigger, once teammates review)* — hostile-skepticism triage of incoming PR comments + calm copy-pasteable replies.

### Recipe C: High-stakes concurrency or database worker
1. `relational-row-claims` *(Explicit-trigger)* — safe row-claim columns, indexes, and locking SQL (`FOR UPDATE SKIP LOCKED` / fencing).
2. `state-machine-analysis` *(Auto)* — map explicit and implicit Go state transitions and recovery paths.
3. `prove` *(Explicit-trigger)* — model-check invariants in TLA+/TLC, prove the check fails on a planted break, and generate a Mermaid shortest-bug-path report.

### Recipe D: Weekly / bi-weekly systemic hardening
1. `reflect` *(Explicit-trigger)* — batch-review `~/.agents/systemic-findings.md` for gaps that repeated across repos over the past 1–2 weeks.
2. `correct` *(Auto)* — push each repeated failure class down into `golangci-strict.yml`, `boundary_test.go`, or regression tests.
3. `no-prose` *(Explicit-trigger)* — prune `AGENTS.md` and repo instructions after rules graduate into deterministic checks.
