---
name: reflect
description: >-
  Mine the active session or recent work for durable learnings — recurring
  mistakes, tooling gotchas, briefing moves, or workflow friction — and route
  each one to a concrete edit on a deterministic check, skill, or model roster.
  Use at the end of a non-trivial task or when Brian says "reflect".
---

# Reflect (Route Learnings Into Durable Edits)

Session insights vanish the moment a chat closes unless they are encoded
somewhere durable. Never write a throwaway retrospective document; route every
real learning to the lowest-layer artifact that will prevent the same friction
next time.

## 1. Mine the session for concrete signals

Review what actually happened in this task or session:
- **Corrections from Brian:** Any time Brian redirected approach, taste, or
  scope.
- **Tooling / CI surprises:** Schema mismatches, flaky container/CI behavior,
  version drift, or broken commands.
- **Agent / model behavior:** Where a model or subagent succeeded cleanly or
  failed predictably (portable capability lessons, not one-off project facts).
- **Repeated manual steps:** Any probe, check, or command run by hand more
  than once.

Drop one-off project trivia that does not generalize.

## 2. Route each learning to the right target

Every surviving learning maps to exactly one target (lowest layer wins):

| Learning type | Target | Skill / Action |
| :--- | :--- | :--- |
| Repeatable code/test/architecture mistake | Repo linter, AST boundary test, or regression test | Use `correct` |
| Repeatable manual probe or verification step | Repo `Makefile` target + CI check or `verify-app` | Update repo `Makefile` / `verify-app` |
| Missing or unclear workflow step across repos | Existing skill in `dotagents/src/skills/<name>/` | Edit that `SKILL.md` or `references/` |
| Portable model capability or briefing lesson | `dotagents/src/skills/operate/references/roster.md` | Reconcile per `roster.md` rules |
| New durable engineering principle | `dotagents/src/skills/principles/SKILL.md` | Add only if backed by real code + enforcement |

## 3. Propose concrete edits and apply after approval

Present a short table:
- **Learning** (one sentence, grounded in what happened)
- **Target file** (exact path)
- **Proposed change** (exact rule, check, or wording edit)

Keep edits small and surgical — never bloat skills with prose that belongs in
a deterministic check (`no-prose`). Wait for Brian's approval before editing
global `dotagents` skills or protected repo guardrails, then apply and verify
the edited files cleanly.
