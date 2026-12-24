# Task skills

Brian's proven skills for recurring kinds of work. Reach for the matching skill before you brief from scratch. Every skill lives at `~/.agents/skills/<name>/SKILL.md` once `install.sh` has run. Give subagents that absolute path, since other providers may not auto-load them.

Two skills (`messaging-architecture` and `project-foundations`) use explicit trigger phrases and are normally user-initiated. When delegating them, load them by reading their `SKILL.md` directly.

| Skill | Use for | Who runs it |
| --- | --- | --- |
| `architect` | Sketching package DAG, types, interfaces, error contracts, and call sites before implementation | **Orchestrator (`deliver`) or standalone `operate`** |
| `correct` | Turning a recurring mistake or review correction into a deterministic check (architecture -> types -> lint -> test) | Operator or subagent (or Brian via `reflect`) |
| `explain` | Evidence-backed runtime walkthroughs (`how`) and design/git rationale (`why`) | Orchestrator, operator, or subagent |
| `go-library-dx` | Designing or reviewing a Go library's public API by its call sites | **Orchestrator (`deliver`) or standalone `operate`** |
| `human-writing` | Cutting AI writing tells and rewriting docs, READMEs, ADRs, and PR descriptions into plain, direct English | Orchestrator, operator, or subagent |
| `messaging-architecture` (explicit-trigger) | Shaping the full message of an idea or an entire project before slides, docs, or a talk | **Orchestrator / interactive only.** It interviews Brian and sets the narrative |
| `no-comments` | Stripping slop/restatement/hack comments and encoding claimed invariants | `operate` worker or subagent |
| `operate` | Ground-level ticket/task operator (one bounded ticket, default harness model, uniform behavior) | Ticket operator |
| `principles` | Brian's 10 core engineering principles and shared [glossary](../../principles/references/glossary.md) | Every agent |
| `project-foundations` (explicit-trigger) | A repository's small details: AGENTS.md, ADRs, LICENSE, ignore files, CODEOWNERS, README | Operator or subagent |
| `readme-writing` | A README in Brian's house style, rendered and checked visually | Operator or subagent |
| `red-team` | Adversarial, proof-only review trying to break a diff or design | Independent fresh reviewer subagent |
| `state-machine-analysis` | Rare, deep work: documenting explicit and implicit state machines in Go systems | Operator or subagent |
| `ux-design` then `ui-design` | `ux-design` creates the UX design in Figcraft files. `ui-design` turns it into the implemented visual design | Operator or subagent, in that order |
| `verify-app` | Generating or auditing a project-local runtime verification skill, feature map, and reusable live driver | Orchestrator or operator |
| `what-breaks` | Tracing cross-module impact outside a diff and proving safety by running real checks | `operate` worker or reviewer subagent |

## Running a skill through a subagent

- Name the skill's absolute path in the brief's Inputs, and say which steps to run.
- Interview and confirmation gates count as satisfied by the brief. Supply the answers the skill would ask Brian for, taken from your brief-back with him.
- Put the skill's artifacts in the handoff directory unless the skill's output belongs in the repo.
