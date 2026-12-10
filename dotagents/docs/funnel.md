# The Funnel & Ordering

Work in `dotagents` flows through **one converging funnel**. Every stage narrows ambiguity and risk before handing structured output to the next stage. You can enter at any stage depending on how clear the problem already is, and every skill also works independently when you only need one pass.

---

## 1. The End-to-End Engineering Funnel

```mermaid
flowchart TD
    subgraph S1["Stage 1: Frame & Explore (Optional Front Door)"]
        LOCK["lock-in (Manual): Expert vocabulary & reframing"]
        TRY["try-this (Manual): Throwaway logic demo / UX vibe / Go spike"]
        REF["refine (Manual): Deepen + Given/When/Then criteria"]
    end

    subgraph S2["Stage 2: Orchestrate & Shape"]
        DEL["deliver (Manual): Triage 1-10 tickets + hostile repo audit"]
        EXP["explain (Auto): How it runs + why it exists"]
        ARC["architect / go-library-dx (Auto): Package DAG, types, error contracts"]
        BIG{"BIG Decision?"}
        BRIAN["Escalate to Brian"]
    end

    subgraph S3["Stage 3: Execute Bounded Tickets"]
        OP["operate (Auto): 1 bounded ticket, uniform behavior"]
        PRIN["principles / programming (Auto): Everyday engineering calls"]
        NOC["no-comments (Auto): Strip comment slop"]
    end

    subgraph S4["Stage 4: Integrated Verification Gate"]
        RED["red-team (Auto): Unanchored proof-only adversarial review"]
        WB["what-breaks (Auto): Impact outside diff + real checks"]
        LIVE["verify-app / direct surface proof: Behavior-matched acceptance check"]
        CI["Full local CI (make check) + close all deferred worker checks"]
    end

    subgraph S5["Stage 5: Ship, Defend & Harden"]
        PR["Clean PR or GitHub Stacked PRs (every PR independently green)"]
        SUS["sus (Manual): Hostile triage of incoming PR comments"]
        INBOX["3-Gate Systemic Findings (~/.agents/systemic-findings.md, default: None)"]
        REFL["reflect (Manual, weekly/bi-weekly): Cluster repeated gaps across repos"]
        CORR["correct / trust-pyramid / no-prose: Push fixes into deterministic checks"]
    end

    LOCK --> REF
    TRY --> REF
    REF --> DEL
    DEL --> EXP --> ARC --> BIG
    BIG -- "Yes" --> BRIAN --> OP
    BIG -- "No (Everyday)" --> OP
    OP --> PRIN --> NOC
    NOC --> RED --> WB --> LIVE --> CI
    CI --> PR
    PR --> SUS
    PR --> INBOX --> REFL --> CORR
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
flowchart TD
    Q["Decision or Ambiguity Hit"] --> D1{"Touches a BIG boundary? (system boundaries, DB/schemas, public APIs, auth/security, narrow guardrail exception, direct deps, merge/deploy)"}
    D1 -- "Yes" --> ESC["Stop & Escalate to Brian (options + recommendation)"]
    D1 -- "No" --> D2{"Answerable from repo docs, principles, or engineering judgment?"}
    D2 -- "Yes" --> AUTO["Decide Autonomously, log in .operate/decisions.md, continue"]
    D2 -- "No (genuine spec ambiguity)" --> ASK["Ask Caller (deliver or Brian) with options + recommendation"]
```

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
flowchart TD
    START["Need to explore an idea or UI"] --> Q1{"Need a 5-minute throwaway answer to ONE question?"}
    Q1 -- "Yes" --> TRY["try-this (Manual): HTML logic demo, 3-layout HTML vibe, or .operate/spike/ Go runnable"]
    Q1 -- "No" --> Q2{"Want 2-3 competing parallel attempts judged & grafted?"}
    Q2 -- "Yes" --> ROY["royale (Manual): Hidden rubric + cross-judge + graft"]
    Q2 -- "No" --> Q3{"Need full UX flow or pixel-checked visual design?"}
    Q3 -- "UX flow / Figcraft" --> UX["ux-design (Auto)"]
    Q3 -- "Design system / tokens / polish" --> UI["ui-design (Auto)"]
    UX --> UI
```

---

## 5. End-to-End Recipes (How You Actually Use This)

### Recipe A: Brand-new repository from zero to high trust
1. `project-foundations` (Manual) — lays `AGENTS.md`, `docs/adr/`, `LICENSE`, `.gitignore`, `.gitattributes`, `CODEOWNERS`, `README.md`.
2. `project-bootstrapping` (Manual) — scaffolds Go API (`bkit-api-template` + BKit ecosystem) or JS/Python baseline.
3. `trust-pyramid` (Manual) — installs pinned tooling (`scripts/tools.sh`), explicit `golangci-strict.yml`, AST `boundary_test.go`, tamper-evident `guardrails.yml`, and testing layers.
4. `verify-app` (Auto) — creates `.agents/skills/verify-<app>/SKILL.md`, feature map, and reusable live smoke driver.

### Recipe B: Fuzzy idea to merged multi-ticket feature
1. `lock-in` *(optional, Manual)* — sharpen domain vocabulary if the problem feels vague.
2. `try-this` *(optional, Manual)* — 5-minute HTML logic demo, 3-layout vibe check, or `.operate/spike/` Go test to settle an uncertain choice.
3. `refine` *(Manual)* — inspect the repo read-only and generate `GIVEN / WHEN / THEN` criteria, edge cases, open questions, and verification oracle.
4. `deliver` *(Manual)* — pass the refined spec; let it funnel through `architect` -> `operate` workers -> `red-team` -> `what-breaks` -> live proof -> GitHub Stacked PRs.
5. `yo` *(Manual, anytime mid-run)* — plain-English catch-up on what changed and what waits on you.
6. `sus` *(Manual, once teammates review)* — hostile-skepticism triage of incoming PR comments + calm copy-pasteable replies.

### Recipe C: High-stakes concurrency or database worker
1. `relational-row-claims` *(Manual)* — safe row-claim columns, indexes, and locking SQL (`FOR UPDATE SKIP LOCKED` / fencing).
2. `state-machine-analysis` *(Auto)* — map explicit and implicit Go state transitions and recovery paths.
3. `prove` *(Manual)* — model-check invariants in TLA+/TLC, prove the check fails on a planted break, and generate a Mermaid shortest-bug-path report.

### Recipe D: Weekly / bi-weekly systemic hardening
1. `reflect` *(Manual)* — batch-review `~/.agents/systemic-findings.md` for gaps that repeated across repos over the past 1–2 weeks.
2. `correct` *(Auto)* — push each repeated failure class down into `golangci-strict.yml`, `boundary_test.go`, or regression tests.
3. `no-prose` *(Manual)* — prune `AGENTS.md` and repo instructions after rules graduate into deterministic checks.
