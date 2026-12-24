# dotagents Documentation

`dotagents` is a portable engineering operating system for AI coding agents. It pairs one thin global baseline ([`src/AGENTS.md`](../src/AGENTS.md)) with 38 modular skills (`17 Auto`, `21 Explicit-trigger`) that run identically across GitHub Copilot Desktop, Codex Desktop, Antigravity Desktop, Claude Code, OpenCode, and T3 Code.

Read these documents in order to understand not only what each skill does, but the worldview that makes them work together as one system.

## Reading order

1. **[Worldview & Mindset](worldview.md)** — Why these skills are built this way. Covers the inverted Trust Pyramid, deny-by-default guardrails, hostile-repo posture, uniform operators, delayed systemic reflection, and hostile acceptance of external feedback.
2. **[The Funnel & Ordering](funnel.md)** — How work flows from raw idea to merged PR and long-term hardening, with Mermaid diagrams for the end-to-end funnel, `.operate/` handoff lifecycle, decision ownership, and concrete step-by-step recipes.
3. **[Complete Skill Catalog](catalog.md)** — All 38 skills grouped by lifecycle stage, with Auto vs. Explicit-trigger invocation rules, when to use (and when not to use) each skill, handoffs, and real prompts to copy.

## Quick orientation

```mermaid
flowchart LR
    A["Mindset (worldview.md)"] --> B["Workflow & Ordering (funnel.md)"]
    B --> C["All 38 Skills (catalog.md)"]
    C --> D["Shared Glossary (glossary.md)"]
```

- **Shared vocabulary:** [`glossary.md`](../src/skills/principles/references/glossary.md) defines recurring terms (`Funnel`, `Deliver`, `Operate`, `Hostile Repo`, `BIG Decision`, `Stacked PRs`, `3-Gate Systemic Finding`).
- **Core principles:** [`principles/SKILL.md`](../src/skills/principles/SKILL.md) lists the 10 engineering principles extracted from real Go applications (`breadboard`) and libraries (`bkit`).
- **Global baseline:** [`src/AGENTS.md`](../src/AGENTS.md) holds the non-negotiable safety, decision-ownership, and quality floor loaded on every turn.
