---
name: reflect
description: >-
  Review ~/.agents/systemic-findings.md (delayed batch reflection across
  weeks) or mine the active session for durable systemic learnings, and route
  each pattern to a concrete edit on a deterministic check, skill, glossary,
  or AGENTS.md. Use weekly/bi-weekly or when Brian says "reflect".
disable-model-invocation: true
---

# Reflect (Delayed & Session Systemic Learning)

The highest-leverage insights appear **over time** when the same guardrail gap
shows up across multiple runs and repos, not from reacting to every small
incident on the spot. Never write a throwaway retrospective; route recurring
patterns to the lowest deterministic layer.

## 1. Choose the input source

- **Batch mode (preferred, weekly/bi-weekly):** Read
  `~/.agents/systemic-findings.md` and cluster repeated guardrail, linter,
  boundary, test-layer, or skill failures across repos and dates.
- **Session mode:** Mine the active session for genuine systemic signals
  (repeated corrections from Brian, tooling/CI traps, missing checks, or
  workflow friction). Drop one-off project trivia and small nitpicks.

## 2. Route each pattern to the lowest durable layer

| Pattern | Target | Action |
| :--- | :--- | :--- |
| Repeatable code, import, or test failure class | `trust-pyramid/references/golangci-strict.yml` or repo check | Encode via `correct` |
| Missing test or verification layer across repos | `trust-pyramid/references/testing-layers.md` or `verify-app` | Update playbook / skill |
| Recurring workflow or handoff friction | `deliver`, `operate`, or matching skill in `dotagents/src/skills/` | Surgical edit to `SKILL.md` |
| New shared term or recurring intent distinction | `principles/references/glossary.md` | Add/refine glossary entry |
| New durable engineering principle | `principles/SKILL.md` | Add only if backed by enforcement |

## 3. Propose edits, apply after approval, and archive

Present a compact table:
- **Pattern** (and how many times / repos it appeared)
- **Target file** (exact path)
- **Proposed change** (exact check, rule, or wording edit)

Keep edits minimal and never bloat prose (`no-prose`). Wait for Brian's
approval before editing global `dotagents` skills or protected guardrails.
After applying approved edits in **Batch mode**, move the resolved lines out
of `~/.agents/systemic-findings.md` (or mark them resolved with the commit/PR)
so the inbox stays clean.
