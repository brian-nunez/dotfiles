# Logic / State Demo (Single HTML File)

A single, self-contained HTML/CSS/JS file saved under
`.operate/spike/<slug>/demo.html` that lets Brian (or a teammate/PM) drive a
state model, workflow, or business-logic design by clicking buttons.

Use this when the question is about **business logic, state transitions,
row-claim lifecycles, or data shape** — things that look fine on paper but
feel wrong once you push them through real sequences.

---

## Process

### 1. State the question at the top of the page
Put a one-paragraph intro at the top of the HTML page naming the exact state
model and question being tested.

### 2. Isolate the pure domain module
Put the actual logic in one pure `<script>` block (or IIFE/module) with zero
DOM, `document`, or button-handler references. The UI calls into the logic;
nothing flows back. Pick the shape that matches the question:
- **Pure reducer:** `(state, action) => state` for discrete events.
- **Explicit state machine:** legal states, guards, and transitions when
  *"which actions are legal right now?"* is the question.
- **Pure functions over plain data:** stateless transformations or parsers.

Keeping the logic pure means the validated rules translate cleanly into Go (or
the target language) later.

### 3. Build the single shareable HTML file
Plain HTML/CSS/JS only — no framework, no bundler, no server, everything
inline so it opens by double-click.

Write every label in **domain language**, not code internals. Layout top to
bottom:
1. **Title & question:** What this demo lets you test.
2. **Current state panel:** Full relevant state rendered as readable labeled
   fields (not a raw JSON dump), updated after every click with a subtle
   highlight on what just changed.
3. **Free-play buttons:** One button per action, always reachable, so Brian
   can poke at the model in any order (disable or show a clear domain error
   when an illegal action is attempted).
4. **Guided walkthroughs (tabbed scenarios):** 3–4 tabs covering the cases
   hardest to reason about on paper:
   - Happy path
   - Tricky edge case
   - Illegal / already-in-that-state attempt
   - Concurrency / repeat-action case (when relevant)

   Each tab shows a 1–2 sentence plain-English description and ordered step
   buttons. Selecting a walkthrough resets to a known initial state so it
   replays identically every time.

Keep the styling clean and restrained: readable typography, generous spacing,
one accent color, zero gimmicks.

### 4. Hand it over & iterate
Give Brian the exact file path to open in his browser. When he says *"wait,
that shouldn't be possible"* or *"I expected X instead"*, that is the bug in
the idea — update the demo quickly if he wants to try another scenario.

---

## Anti-patterns
- Do not add unit tests or wire to a real database.
- Do not mix DOM code into the pure domain module.
- Do not reach for React, Vite, or a dev server.
- Do not ship the HTML shell into production.
