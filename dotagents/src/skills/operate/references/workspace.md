# `.operate/` Workspace Specification

`.operate/` is the ephemeral handoff directory inside the repository root used
by `deliver` and `operate` to pass structured state between stages without
bloating context windows or leaking scratch files into git.

## 1. Setup & Git Hygiene

Before writing any file into `.operate/`:
1. Create `.operate/briefs`, `.operate/reports`, and `.operate/reviews`.
2. Add `.operate/` to `.git/info/exclude` if not already present (never edit
   the repo's tracked `.gitignore`).
3. Keep any copied module/code snapshots **outside** any Go/JS module root so
   build and lint tools never scan them.

## 2. Directory Layout

```text
.operate/
├── plan.md                     # Feature scope, complexity triage, ticket DAG & status
├── decisions.md                # Append-only log of autonomous decisions & escalations
├── briefs/
│   └── <ticket-id>.md          # Exact work brief for one operate worker (e.g. t1-core.md)
├── reports/
│   └── <ticket-id>.md          # Structured handback from that operate worker
└── reviews/
    └── r<N>-red-team.md        # Unanchored red-team review output per round (r1, r2, r3)
```

Use short, deterministic ticket IDs (`t1-core-types`, `t2-http-handler`) so
every brief, report, and review links by exact path.

## 3. File Formats

### `plan.md` (owned by `deliver`)
```markdown
# Plan: <feature name>

- **Base ref:** `origin/main` @ `<sha>`
- **Complexity:** Small | Medium | Feature (N tickets)
- **Hostile-repo notes:** <existing slop or missing guardrails to isolate from>
- **PR strategy:** Single PR | Stacked PRs (list stack order)

## Ticket DAG
| ID | Scope | Depends on | Status | Brief | Report |
| :--- | :--- | :--- | :--- | :--- | :--- |
| t1-core | ... | none | pending / in_progress / done | briefs/t1-core.md | reports/t1-core.md |
```

### `decisions.md` (append-only, shared by `deliver` and `operate`)
One bullet per material everyday decision or BIG decision escalation:
```markdown
- **<ticket-id or stage>** | <decision made> | **Why:** <principle / repo evidence> | **Reversible:** yes/no
```

### `reports/<ticket-id>.md` (owned by `operate`)
```markdown
# Report: <ticket-id>

## Changes
- `<path>`: <what changed>

## Verification
- `<exact command>`: passed / failed (<key output>)

## Autonomous Decisions
- <material decision, or "None">

## Open Questions / Blockers
- <question with options + recommendation, or "None">

## Unverified / Deferred
- `<check or operation>` | **Expected:** <observable result> | **Owner:** <who runs it / blocker> (or "None")

## Candidate Systemic Finding (3-Gate)
- <finding clearing all 3 gates, or "None">
```

## 4. Cleanup (Mandatory Before Commit / PR)

Before committing or opening any PR:
1. Delete `.operate/` completely (`rm -rf .operate`).
2. Remove the `.operate/` line from `.git/info/exclude` if you added it.
3. Confirm `git status --porcelain` shows zero `.operate/` or scratch artifacts.
