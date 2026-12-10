# UX Vibe Check (Multi-Layout Variations)

Generate **3 structurally different UI variations** switchable from a floating
bottom bar (`← / →` arrows and keyboard keys) so Brian can flip between them,
sense the UX vibe, pick a winner, or combine pieces (*"header from B with
layout from C"*).

**Default to a single plain HTML/CSS/JS file** under
`.operate/spike/<slug>/vibe.html` (zero bundler, zero React, opens by
double-click). Use an in-app `?variant=` route **only** when Brian is tweaking
an existing web/Templ/React page and wants to judge the variations directly
against the real header, sidebar, and live data.

---

## Process

### 1. State the question and pick N (default: 3, max: 5)
Show a one-line summary at the top (or inside the switcher tooltip) naming the
3 structural directions, e.g.:
> *"3 variations of the experiment dashboard: A (dense table), B (split master-detail), C (timeline cards)."*

### 2. Make the variations structurally different
Every variation must disagree on **layout, information hierarchy, or primary
affordance** — never just colors or copy tweaks. Three slightly different card
grids is wallpaper, not a vibe check.
- Use realistic domain content (never "Lorem ipsum" or "Item 1").
- If a variation needs fake interactions (tabs, filters, modals), stub them
  in-memory so the vibe feels real without wiring real mutations.

### 3. Add the floating switcher bar
Place a compact fixed-position pill at the bottom-center of the viewport with:
- **Left arrow (`←`)**: cycles to the previous variation (wraps around).
- **Current label**: shows key + short structural name, e.g., `B · Split detail`.
- **Right arrow (`→`)**: cycles forward (wraps around).

Behavior:
- Syncs with `?variant=A|B|C` in the URL (via `history.replaceState` in plain
  HTML, or the framework router if mounted in-app) so reload and sharing keep
  the active variation.
- Keyboard `ArrowLeft` / `ArrowRight` cycles variations; ignore arrow keys
  when focus is inside `<input>`, `<textarea>`, or `[contenteditable]`.
- Visually distinct high-contrast pill so it clearly reads as a switcher, not
  part of the UI.
- If mounted inside an existing app (React/Templ), gate it strictly behind a
  dev-only guard so it can never ship to production.

### 4. Hand over & close out
Give Brian the file path (or local URL + `?variant=` keys). Once he picks a
direction (or hybrid):
- Record the chosen direction and why.
- Hand off to `ui-design` if he wants a full tokenized/polished design pass,
  or straight to `architect` / `deliver` to implement cleanly in production.
- Delete `.operate/spike/<slug>/` (or move to a `spike/<slug>` branch) so
  throwaway variants never rot in `main`.

---

## Anti-patterns
- Variations that only change colors, fonts, or copy.
- Wiring real backend mutations or persistence into a vibe check.
- Pulling in React/Vite/npm when a single plain HTML/CSS/JS file answers the
  question faster.
- Promoting throwaway variant markup directly into production without
  rewriting cleanly.
