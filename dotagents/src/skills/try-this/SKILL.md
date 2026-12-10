---
name: try-this
description: >-
  Build a fast, zero-ceremony throwaway spike to answer one concrete design,
  logic, UX vibe, or backend/API question. Produces a self-contained HTML
  logic demo, a plain HTML/CSS/JS multi-layout UX vibe check, or an isolated
  backend spike under .operate/spike/ — never polluting main or production
  guardrails.
disable-model-invocation: true
---

# Try This (Zero-Ceremony Throwaway Spikes)

A spike is **throwaway code that answers one concrete question**. No discovery
interview, no design brief, no token system, and no test suite. Pick the shape
that settles the question fastest, learn from it, capture the answer, and
rewrite cleanly when building for real.

*(When you want full UX/UI polish with tokens and screenshot critique, use
`ux-design` / `ui-design`. When you want competing production-grade candidates,
use `royale`.)*

---

## 1. Pick a branch

Identify which question is being answered from Brian's prompt or surrounding
code (ask one quick question only if genuinely ambiguous):

| Question | Artifact | Guide |
| :--- | :--- | :--- |
| **"Does this logic, workflow, or state model feel right?"** | Single double-clickable HTML/CSS/JS interactive demo with pure domain module + live state + guided walkthroughs | [logic-demo.md](references/logic-demo.md) |
| **"What's the UX vibe / which layout feels right?"** | Single double-clickable HTML/CSS/JS file with 3 structurally different layouts + floating `← / →` switcher (or optional `?variant=` in-app route) | [ux-vibe.md](references/ux-vibe.md) |
| **"Does this Go API, protocol, or backend idea work?"** | Minimal runnable spike isolated under `.operate/spike/<slug>/` | [backend-spike.md](references/backend-spike.md) |

---

## 2. Universal rules (all three branches)

1. **State the question visibly at the top.** One short paragraph or banner
   naming the exact question being tested so Brian can judge immediately
   whether the spike settled it.
2. **Isolate under `.operate/spike/<slug>/` (never pollute `main` or prod
   guardrails).**
   - Ensure `.operate/` is listed in `.git/info/exclude` (never edit tracked
     `.gitignore`).
   - Keep throwaway Go/TS files out of tracked production packages so
     `golangci-lint`, `boundary_test.go`, `deadcode`, and `coverage-check`
     never trip.
   - If you want to preserve a spike as a primary reference later, commit it
     to a dedicated `spike/<slug>` branch — never merge spike code into `main`.
3. **Trivial to run.**
   - Logic demos and UX vibe checks are single plain HTML/CSS/JS files that
     open by double-click (no bundler, no npm install, no server).
   - Backend spikes run with one copy-pasteable command.
4. **No persistence by default.** State lives in memory. If the question
   specifically tests a database or queue, use a throwaway SQLite file or
   ephemeral container clearly marked as disposable.
5. **Skip the polish.** No tests, no premature abstractions, no error handling
   beyond what keeps the spike runnable.
6. **Surface the state.** After every action or variant switch, make the
   changed state or structural difference immediately visible.
7. **Capture the answer, rewrite for production.** Once Brian settles on a
   direction, summarize the verdict in plain English (ready for `docs/adr/`,
   `refine`, or `architect`), delete `.operate/spike/<slug>/` (or move to a
   `spike/<slug>` branch), and build the real feature cleanly through
   `architect` → `deliver` / `operate`. Never promote throwaway spike code
   directly to production.
