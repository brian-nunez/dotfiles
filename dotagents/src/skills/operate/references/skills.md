# Task skills

Brian's proven skills for recurring kinds of work. Reach for the matching skill before you brief from scratch. Every skill lives at `~/.agents/skills/<name>/SKILL.md` once `install.sh` has run. Give subagents that absolute path, since other providers may not auto-load them.

Two skills are manual (`disable-model-invocation: true`), so the harness will not surface them. Load them by reading their `SKILL.md` directly.

| Skill | Use for | Who runs it |
| --- | --- | --- |
| `architect` | Sketching package DAG, types, interfaces, error contracts, and call sites before implementation | **Operator only.** Architecture and boundaries stay with you |
| `correct` | Turning a recurring mistake or review correction into a deterministic check (architecture -> types -> lint -> test) | Operator or subagent |
| `explain` | Evidence-backed runtime walkthroughs (`how`) and design/git rationale (`why`) | Operator or subagent |
| `go-library-dx` | Designing or reviewing a Go library's public API by its call sites | **Operator only.** API shape is judgement work that stays with you |
| `market-recap` | A sourced market move, inflation, Fed, and recession-indicator report with a yes or no recession verdict | Operator or subagent |
| `messaging-architecture` (manual) | Shaping the full message of an idea or an entire project before slides, docs, or a talk | **Operator only.** It interviews Brian and sets the narrative |
| `no-comments` | Stripping slop/restatement/hack comments and encoding claimed invariants | Operator or subagent |
| `no-prose` | Auditing `AGENTS.md`/rules/skills and moving enforceable rules down into deterministic checks | Operator or subagent |
| `principles` | Brian's 10 core engineering principles (stdlib-first, core-first, silent libraries, zero-suppression, oracle independence) | Operator or subagent |
| `project-foundations` (manual) | A repository's small details: AGENTS.md, ADRs, LICENSE, ignore files, CODEOWNERS, README | Operator or subagent |
| `readme-writing` | A README in Brian's house style, rendered and checked visually | Operator or subagent |
| `red-team` | Adversarial, proof-only review trying to break a diff or design | Operator or independent reviewer subagent |
| `reflect` | Mining a session for durable learnings and routing each to a skill, linter, or roster edit | **Operator only.** Keeps the skill library and roster clean |
| `state-machine-analysis` | Rare, deep work: documenting explicit and implicit state machines in Go systems | Operator or subagent |
| `trust-pyramid` | Auditing a Go repo's deterministic guardrails and testing layers, producing a phased migration plan, and implementing approved waves | Operator or subagent |
| `ux-design` then `ui-design` | `ux-design` creates the UX design in Figcraft files. `ui-design` turns it into the implemented visual design | Operator or subagent, in that order |
| `verify-app` | Generating or auditing a project-local runtime verification skill, feature map, and reusable live driver | Operator or subagent |
| `what-breaks` | Tracing cross-module impact outside a diff and proving safety by running real checks | Operator or subagent |

## Running a skill through a subagent

- Name the skill's absolute path in the brief's Inputs, and say which steps to run.
- Interview and confirmation gates count as satisfied by the brief. Supply the answers the skill would ask Brian for, taken from your brief-back with him.
- Put the skill's artifacts in the handoff directory unless the skill's output belongs in the repo.
