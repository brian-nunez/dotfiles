# Task skills

Brian's proven skills for recurring kinds of work. Reach for the matching skill before you brief from scratch. Every skill lives at `~/.agents/skills/<name>/SKILL.md` once `install.sh` has run. Give subagents that absolute path, since other providers may not auto-load them.

Two skills are manual (`disable-model-invocation: true`), so the harness will not surface them. Load them by reading their `SKILL.md` directly.

| Skill | Use for | Who runs it |
| --- | --- | --- |
| `architect` | Sketching package DAG, types, interfaces, error contracts, and call sites before implementation | **Orchestrator (`deliver`) or standalone `operate`** |
| `correct` | Turning a recurring mistake or review correction into a deterministic check (architecture -> types -> lint -> test) | Operator or subagent (or Brian via `reflect`) |
| `deliver` | High-level autonomous feature orchestrator (1–10 tickets, hostile repo audit, Stacked PRs, 3-gate systemic findings) | **Feature orchestrator** |
| `explain` | Evidence-backed runtime walkthroughs (`how`) and design/git rationale (`why`) | Orchestrator, operator, or subagent |
| `go-library-dx` | Designing or reviewing a Go library's public API by its call sites | **Orchestrator (`deliver`) or standalone `operate`** |
| `human-writing` | Cutting AI writing tells and rewriting docs, READMEs, ADRs, and PR descriptions into plain, direct English | Orchestrator, operator, or subagent |
| `market-recap` | A sourced market move, inflation, Fed, and recession-indicator report with a yes or no recession verdict | Operator or subagent |
| `messaging-architecture` (manual) | Shaping the full message of an idea or an entire project before slides, docs, or a talk | **Orchestrator / interactive only.** It interviews Brian and sets the narrative |
| `no-comments` | Stripping slop/restatement/hack comments and encoding claimed invariants | `operate` worker or subagent |
| `no-prose` | Auditing `AGENTS.md`/rules/skills and moving enforceable rules down into deterministic checks | Operator or subagent |
| `operate` | Ground-level ticket/task operator (one bounded ticket, default harness model, uniform behavior) | Ticket operator |
| `principles` | Brian's 10 core engineering principles and shared [glossary](../../principles/references/glossary.md) | Every agent |
| `project-foundations` (manual) | A repository's small details: AGENTS.md, ADRs, LICENSE, ignore files, CODEOWNERS, README | Operator or subagent |
| `readme-writing` | A README in Brian's house style, rendered and checked visually | Operator or subagent |
| `red-team` | Adversarial, proof-only review trying to break a diff or design | Independent fresh reviewer subagent |
| `reflect` | Batch-reviewing `~/.agents/systemic-findings.md` or a session for durable learnings and routing edits to checks/skills | **Interactive with Brian** (delayed reflection) |
| `state-machine-analysis` | Rare, deep work: documenting explicit and implicit state machines in Go systems | Operator or subagent |
| `trust-pyramid` | Auditing a Go repo's deterministic guardrails and testing layers, producing a phased migration plan, and implementing approved waves | Orchestrator or operator |
| `ux-design` then `ui-design` | `ux-design` creates the UX design in Figcraft files. `ui-design` turns it into the implemented visual design | Operator or subagent, in that order |
| `verify-app` | Generating or auditing a project-local runtime verification skill, feature map, and reusable live driver | Orchestrator or operator |
| `what-breaks` | Tracing cross-module impact outside a diff and proving safety by running real checks | `operate` worker or reviewer subagent |

## Running a skill through a subagent

- Name the skill's absolute path in the brief's Inputs, and say which steps to run.
- Interview and confirmation gates count as satisfied by the brief. Supply the answers the skill would ask Brian for, taken from your brief-back with him.
- Put the skill's artifacts in the handoff directory unless the skill's output belongs in the repo.
