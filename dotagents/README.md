<p align="center">
  <img src="docs/brand/icon.svg" width="128" height="128" alt="dotagents icon: a white node branching out to three smaller nodes on an indigo rounded square">
</p>

<h1 align="center">dotagents</h1>

<p align="center">
  <b>Portable agent instructions; one AGENTS.md and a shared skill library, symlinked into every coding agent you use.</b>
</p>

<p align="center">
  A single install script links the same guidelines and skills into Claude Code, OpenAI Codex, Gemini / Antigravity, OpenCode, GitHub Copilot CLI and the Agent Skills standard directory, so every agent works the same way.<br>
  <i>By Brian Nunez.</i>
</p>

<p align="center">
  <img alt="Written in Bash and Markdown" src="https://img.shields.io/badge/written%20in-Bash%20%C2%B7%20Markdown-4338ca?style=flat-square&logo=gnubash&logoColor=white">
  <img alt="Agents: Claude Code, Codex, Gemini, OpenCode, Copilot" src="https://img.shields.io/badge/agents-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Gemini%20%C2%B7%20OpenCode%20%C2%B7%20Copilot-6366f1?style=flat-square">
  <img alt="Skills: 38" src="https://img.shields.io/badge/skills-38-4338ca?style=flat-square">
  <br>
  <a href="https://www.linkedin.com/in/brianjnunez/"><img alt="LinkedIn: Brian Nunez" src="https://img.shields.io/badge/LinkedIn-Brian%20Nunez-0A66C2?style=flat-square&logo=linkedin&logoColor=white"></a>
</p>

<p align="center">
  <a href="#quick-start"><img alt="Install" src="https://img.shields.io/badge/Install-4338ca?style=for-the-badge&logo=gnubash&logoColor=white" height="40"></a>
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="docs/README.md"><b>Documentation</b></a> ·
  <a href="#skills">Skills</a> ·
  <a href="#supported-agents">Supported agents</a> ·
  <a href="src/AGENTS.md">Agent guidelines</a>
</p>

<br>

> [!WARNING]
> **The installer replaces existing global instruction files.** `install.sh` uses `ln -sf`, so a real `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, `~/.gemini/config/AGENTS.md`, `~/.config/opencode/AGENTS.md`, `~/.agents/AGENTS.md` or `~/.copilot/copilot-instructions.md` is overwritten by a symlink. Back up any of those files you want to keep before you run it.

<p align="center">
  <a href="#why-dotagents">Why dotagents</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="#skills">Skills</a> ·
  <a href="#supported-agents">Supported agents</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#adding-a-skill">Adding a skill</a> ·
  <a href="#repository-layout">Repository layout</a>
</p>

## Why dotagents

- **One source.** [`src/AGENTS.md`](src/AGENTS.md) holds the universal guidelines (communication, decision ownership, planning, safety and verification) and every supported agent reads that same file.
- **Live.** Everything is symlinked, not copied. Edit a file in this repository and every agent sees the change on its next session, with no reinstall.
- **Non-destructive for skills.** Skills are linked one directory at a time, so skills that other tools install into the same `skills/` directory stay in place. The installer stops instead of overwriting a skill directory that is not a symlink.
- **Explicit trigger phrases.** All skills are enabled for model discovery across harnesses. Skills that should only run on request use tight, explicit trigger phrases in their `description` (for example, `"Trigger this only if the user says 'deliver'..."`) instead of `disable-model-invocation: true`, so they work across every harness without accidentally firing on routine turns.

## Documentation

The full design rationale, ordering, diagrams, and per-skill reference live in [`docs/`](docs/README.md):

- **[Documentation Hub](docs/README.md)** — Reading order and quick orientation across the 38 skills.
- **[Worldview & Mindset](docs/worldview.md)** — Why the suite is built this way: inverted Trust Pyramid, deny-by-default guardrails, hostile-repo posture, uniform `operate`, harness independence, delayed 3-gate systemic findings, and hostile acceptance.
- **[The Engineering Funnel & Workflows](docs/funnel.md)** — End-to-end Mermaid diagrams, decision ownership, `.operate/` handoffs, exploration skill selection, and step-by-step recipes.
- **[Complete 38-Skill Catalog](docs/catalog.md)** — Every Auto (17) and Explicit-trigger (21) skill grouped by lifecycle stage with triggers, handoffs, and example prompts.

## Skills

Each skill is a directory under [`src/skills/`](src/skills) with a `SKILL.md` file. Every skill is discoverable by the agent: Auto skills trigger when the task matches the description; Explicit-trigger skills only run when you invoke them by their trigger phrase (for example, saying `"deliver"`, `"sus"`, or `"market recap"`).

| Skill | Invocation | Description |
| ----- | ---------- | ----------- |
| **[Architect](src/skills/architect/SKILL.md)** | Auto | Sketches package boundaries, dependency DAG, types, interfaces, error contracts, and call sites before writing implementation code. |
| **[Correct](src/skills/correct/SKILL.md)** | Auto | Turns any recurring mistake or review correction into a permanent deterministic check (architecture -> types -> lint -> test -> docs last) and proves it fails on a real past mistake. |
| **[Docker Patterns](src/skills/docker-patterns/SKILL.md)** | Auto | Docker and Docker Compose conventions: image selection, multi-stage builds, health checks, resource limits and file organization. |
| **[Explain](src/skills/explain/SKILL.md)** | Auto | Evidence-backed runtime walkthroughs (`how`) and design/git rationale (`why`) citing exact files, lines, ADRs, and commits. |
| **[Go Library DX](src/skills/go-library-dx/SKILL.md)** | Auto | Designs and reviews Go library APIs by their call sites: write the usage first, hold it to usage rules with good and bad examples, then build the internals. Adds parity rules for libraries with pluggable backends or drivers. |
| **[Human Writing](src/skills/human-writing/SKILL.md)** | Auto | Cuts AI writing tells (em dashes, semicolons, filler, vague hype, ownership framing, and "not X, it's Y" contrasts) and rewrites prose into plain, direct English. |
| **[No Comments](src/skills/no-comments/SKILL.md)** | Auto | Audits code comments, strips slop, restatement, and workaround-justifying comments, and encodes real invariants into types, lints, or tests. |
| **[Operate](src/skills/operate/SKILL.md)** | Auto | Ground-level ticket/task operator using the host harness's default model: executes one bounded ticket with uniform behavior, asks questions on real ambiguity, strips slop comments, verifies locally, and uses [workspace.md](src/skills/operate/references/workspace.md), [briefing.md](src/skills/operate/references/briefing.md), and [skills.md](src/skills/operate/references/skills.md). |
| **[Principles](src/skills/principles/SKILL.md)** | Auto | Brian's 10 core engineering principles extracted from `breadboard` and `bkit` plus the shared workflow [glossary](src/skills/principles/references/glossary.md). |
| **[Programming](src/skills/programming/SKILL.md)** | Auto | Tech stack, package managers and coding standards for software engineering tasks. |
| **[Red Team](src/skills/red-team/SKILL.md)** | Auto | Evidence-backed adversarial review trying to break a diff or design; only findings proven by a runnable reproduction or exact spec contradiction survive. |
| **[State-machine Analysis](src/skills/state-machine-analysis/SKILL.md)** | Auto | Discovers and documents explicit and implicit state machines within and across Go applications, with optional semantic navigation, transition diagrams, recovery analysis, evidence, and coverage gaps. |
| **[Verify App](src/skills/verify-app/SKILL.md)** | Auto | Generates and maintains a project-local runtime verification skill, feature map, and reusable driver script/CLI to prove live behavior with real artifacts. |
| **[What Breaks](src/skills/what-breaks/SKILL.md)** | Auto | Traces what a change can break outside its diff (callers, build tags, persisted state, API compatibility) and proves safety by running real checks. |
| **[README Writing](src/skills/readme-writing/SKILL.md)** | Auto | Writes a README in a fixed house style, then renders and checks it visually with the bundled [scripts](src/skills/readme-writing/scripts). |
| **[UI Design](src/skills/ui-design/SKILL.md)** | Auto | Designs the look, feel and UX of a page or screen: discovery interview, confirmed brief, grayscale directions, an HTML mockup and screenshot-driven self-critique, with bundled tokens, palettes and icons. |
| **[UX Design](src/skills/ux-design/SKILL.md)** | Auto | Uses an adaptive discovery interview, an agreed brief and iterative design-tool or isolated HTML mockups to refine visual direction, UX flows and responsive interfaces, with 14 focused references. |
| **[ASD-STE100](src/skills/asd-ste100/SKILL.md)** | Explicit-trigger | Rewrites technical or agent-facing English using ASD-STE100 Simplified Technical English rules to remove ambiguity. |
| **[Decommissioning](src/skills/decommissioning/SKILL.md)** | Explicit-trigger | Procedures for tearing down infrastructure, services, databases and networks. |
| **[Deliver](src/skills/deliver/SKILL.md)** | Explicit-trigger | High-level autonomous feature orchestrator for 1–10 ticket features: gauges complexity, treats repos as hostile, dispatches `operate` workers via `.operate/`, verifies via `red-team`/`what-breaks`/`verify-app`, ships GitHub Stacked PRs, and logs 3-gate systemic findings. |
| **[Dude](src/skills/dude/SKILL.md)** | Explicit-trigger | Restates the last message in plain human language, with no jargon. |
| **[Infrastructure and Networking](src/skills/infrastructure-and-networking/SKILL.md)** | Explicit-trigger | Guidelines for deploying, managing and securing servers, networks and services. |
| **[Interview Drill](src/skills/interview-drill/SKILL.md)** | Explicit-trigger | Adds, lists, picks, updates, and deletes coding problem cards in the Mochi "Interview LeetCode / Problems" deck through a bundled script. |
| **[Lock In](src/skills/lock-in/SKILL.md)** | Explicit-trigger | Teaches the established expert vocabulary and neighboring-field terms for what you are building, surfaces omitted concerns, and rewrites your description with sharper words. |
| **[Market Recap](src/skills/market-recap/SKILL.md)** | Explicit-trigger | Delivers a full chat recap and a six-page LaTeX PDF covering index moves and their causes, movers, breaking news, inflation prints, the Fed rate and calendar, and a full recession-indicator checklist ending in a yes or no verdict, with a worked [example](src/skills/market-recap/examples/2026-11-25.md). |
| **[Messaging Architecture](src/skills/messaging-architecture/SKILL.md)** | Explicit-trigger | Shapes an audience-first message before writing slides, diagrams, a talk track or a document. |
| **[No Prose](src/skills/no-prose/SKILL.md)** | Explicit-trigger | Audits agent-facing prose (`AGENTS.md`, rules, repo skills), moves enforceable rules down into deterministic checks, and cuts redundant instructions. |
| **[Project Bootstrapping](src/skills/project-bootstrapping/SKILL.md)** | Explicit-trigger | How new projects are scaffolded: Go API templates, the BKit library ecosystem, JS/TS setup and build tooling. |
| **[Project Foundations](src/skills/project-foundations/SKILL.md)** | Explicit-trigger | Interviews you, then lays or completes a repository's language-agnostic foundations: AGENTS.md, MADR decision records, LICENSE, .gitignore, .gitattributes, CODEOWNERS, project skills, optional APM and the README. |
| **[Prove](src/skills/prove/SKILL.md)** | Explicit-trigger | Creates and maintains project-local formal verification (TLA+/TLC or domain-fit verifiers) with mutation-tested invariants and plain-English + Mermaid shortest-bug-path reports. |
| **[Refine](src/skills/refine/SKILL.md)** | Explicit-trigger | Read-only, platform-agnostic drafting aid: inspects the repo when present, deepens rough prompts/stories/issues without bloating scope, flags untestable criteria, drafts single-behavior Given/When/Then criteria and domain edge cases, and surfaces unsettled open questions. |
| **[Reflect](src/skills/reflect/SKILL.md)** | Explicit-trigger | Batch-reviews `~/.agents/systemic-findings.md` (or the active session) for recurring systemic patterns and routes each to a concrete edit on a check, skill, or glossary. |
| **[Relational Row Claims](src/skills/relational-row-claims/SKILL.md)** | Explicit-trigger | Claim columns, indexing and locking syntax for workers that claim rows from a relational table. |
| **[Royale](src/skills/royale/SKILL.md)** | Explicit-trigger | Spawns 2–3 competing candidates on the same task using the harness default model, scores them with an unanchored judge, picks the strongest base, grafts the best ideas by hand, and verifies the result. |
| **[Sus](src/skills/sus/SKILL.md)** | Explicit-trigger | Evaluates incoming PR comments, reviews, or external opinions with hostile skepticism (assumed incorrect until proven against real code/tests), outputting a 5-bucket verdict table and calm, copy-pasteable replies. |
| **[Trust Pyramid](src/skills/trust-pyramid/SKILL.md)** | Explicit-trigger | Audits a repository's deterministic guardrails and verification stack (Go and TypeScript, with a schema-verified strict `.golangci.yml` v2 template, a verified strict ESLint registry, and a React TSX profile), identifies gaps across formatting, linting, vet, architecture boundaries, security, and testing layers, produces a phased migration plan, and implements approved waves. |
| **[Try This](src/skills/try-this/SKILL.md)** | Explicit-trigger | Builds fast, zero-ceremony throwaway spikes under `.operate/spike/` to answer one question: plain HTML/CSS/JS interactive logic demos, multi-layout UX vibe checks (`← / →` switcher), or isolated backend/Go API spikes. |
| **[Yo](src/skills/yo/SKILL.md)** | Explicit-trigger | Read-only plain-English catch-up (in `dude`'s voice) summarizing what changed and laying out every waiting decision with enough context to decide from one reply. |

## Supported agents

`install.sh` creates these links. All paths are relative to your home directory.

| Agent | Guidelines link | Skills directory |
| ----- | --------------- | ---------------- |
| **Claude Code** | `~/.claude/CLAUDE.md` | `~/.claude/skills/` |
| OpenAI Codex CLI | `~/.codex/AGENTS.md` | `~/.codex/skills/` |
| Gemini / Antigravity | `~/.gemini/config/AGENTS.md` | `~/.gemini/config/skills/` |
| OpenCode | `~/.config/opencode/AGENTS.md` | Not linked |
| Agent Skills standard | `~/.agents/AGENTS.md` | `~/.agents/skills/` |
| GitHub Copilot CLI | `~/.copilot/copilot-instructions.md` | `~/.copilot/skills/` |

Claude Code reads `CLAUDE.md` and GitHub Copilot reads `copilot-instructions.md` instead of `AGENTS.md`, so their links have different names but point to the same file.

## Quick start

```bash
git clone https://github.com/brian-nunez/dotagents.git   # clone the repository
cd dotagents                                              # enter it
./install.sh                                              # link AGENTS.md and skills into every agent
```

The links point to the absolute path of the clone, so keep the repository where you cloned it. If you move it, run `./install.sh` again from the new location.

Run the script again at any time; it is safe to repeat. It also migrates older installs: a `skills/` directory that was itself a symlink into this repository is replaced with a real directory of per-skill links.

If a skill directory with the same name already exists and is not a symlink, the script prints `Cannot link <skill>: <path> already exists and is not a symlink.` and exits. Targets processed before that point stay linked. Move or remove the conflicting directory, then run the script again.

## Adding a skill

Create a directory under `src/skills/` that contains a `SKILL.md` with `name` and `description` front matter. For example, the front matter of [`messaging-architecture`](src/skills/messaging-architecture/SKILL.md):

```markdown
---
name: messaging-architecture
description: Trigger this only if the user says 'messaging architecture' or asks to shape an audience-first message before writing slides, diagrams, a talk track, or a document.
---
```

Use an explicit `"Trigger this only if the user says '...'"` description for skills that should only run on request. Then run `./install.sh` so the new directory is linked into each agent; edits to existing skills need no reinstall. Directories without a `SKILL.md` are skipped.

## Repository layout

```text
dotagents/
├── install.sh           # links AGENTS.md and each skill into every agent
├── docs/
│   ├── README.md        # documentation hub and reading order
│   ├── worldview.md     # philosophy, mental model, and design context
│   ├── funnel.md        # end-to-end workflows, ordering, and diagrams
│   ├── catalog.md       # all 38 skills grouped by lifecycle stage
│   └── brand/           # project icon
└── src/
    ├── AGENTS.md        # universal agent guidelines
    └── skills/
        └── <skill>/
            ├── SKILL.md # skill instructions and front matter
            └── ...      # optional references/ and scripts/
```
