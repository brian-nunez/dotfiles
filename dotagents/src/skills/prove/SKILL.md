---
name: prove
description: >-
  Formally verify high-stakes concurrency, state-machine, retry, lease, and
  row-claim invariants — or bring an existing formal model back in sync after
  code changes. Builds a pinned, reproducible model-checking harness (TLA+/TLC
  by default), generates or maintains a project-local verification skill, and
  reports results in plain English with Mermaid statecharts and shortest bug
  paths.
disable-model-invocation: true
---

# Prove (Formal Verification & Statechart Reporting)

Tests check the cases someone thought to write. Formal verification checks every
reachable interleaving or input within a stated bound. This skill finds where a
bug costs the most and tests reach the least, proves (or breaks) its core
invariants with a pinned, reproducible verifier, and leaves a project-local
skill so future agents recheck changes cold.

Brian must be able to trust and act on every result without learning TLA+ or a
proof assistant.

---

## When to use & natural pairings

Use `prove` on code where rare interleavings, crashes, or retries break
critical promises: Go goroutine protocols, distributed leases, retry/idempotency
state, fencing tokens, crash recovery, and lock ordering.

- **Pair with `state-machine-analysis`:** Run `state-machine-analysis` first
  when a codebase's explicit and implicit state machines, guards, and failure
  windows are not yet mapped. Feed its reconstructed transitions directly into
  the formal model.
- **Pair with `relational-row-claims`:** Row-claim queues and leases are prime
  `prove` targets — verify double-claim exclusion, `claim_expires_at` expiry
  races, `claim_id` fencing-token rejection of stale workers, and retry/deadline
  bounds under concurrent workers and crashes.
- **Align with `trust-pyramid`:** Formal checks sit alongside property, fuzz,
  and mutation tests in the executable verification layer. Follow oracle
  independence (specs and docs define the promise, not the implementation) and
  turn every one-off check into a reproducible `make` target.

---

## Mode selection

- **Create mode:** The repo has no project-local formal verification skill yet
  (`.agents/skills/prove-*/SKILL.md`), or Brian names a new target to model.
- **Maintain mode:** A project-local formal verification skill exists and code
  has moved past its recorded sync commit (merges, refactors, or edits that
  skipped rechecking).

---

## Non-negotiable rules

1. **True to the code.** Every state variable, action, and guard cites exact
   `file:line` references. What the model treats as one atomic step must be one
   atomic step in the code (a single SQL transaction, CAS, or mutex-held
   section — never collapse two separate locks, queries, or network hops into
   one action). Use the repo's real nouns.
2. **Able to fail.** A check you have never seen fail proves nothing. Before
   trusting any pass, plant a concrete break in the formal model (or in an
   isolated scratch copy/worktree for code-level verifiers — never leaving
   dirty edits in tracked product code), prove the verifier catches it, then
   revert the break.
3. **Findings stay findings.** Never weaken an invariant, narrow a bound, or
   distort a model to make a failing check pass. Do not edit product code during
   a `prove` run unless Brian explicitly asks. Keep verification updates in a
   separate change from product fixes.
4. **Pinned, reproducible tooling.** Pin exact verifier versions and checksums
   (for example, `tla2tools.jar` + Java installed into gitignored `.tools/` via
   `scripts/tools.sh`) and expose one cheap `make` target (e.g.,
   `make prove-<area>`). Never rely on ambient global binaries and never
   pollute `go.mod` with dev-only tools.
5. **Honest about bounds and assumptions.** Explicitly state constants,
   state/action constraints, symmetry sets, atomicity assumptions, and what is
   excluded. A pass proves the property for the model within those bounds — not
   the whole system.
6. **Readable without the tool.** State each property and its harm in one plain
   sentence. Report state spaces and counterexamples with Mermaid diagrams and
   numbered steps in the code's words.

---

## Let the question choose the tool

Pick the lowest-cost tool that actually answers the question, and tell Brian
why you chose it:

- **Interleavings, races, retries, leases, state machines (default):** TLA+
  with TLC. Works across any language and fits Go concurrency and SQL row-claim
  workflows cleanly.
- **Function-level input or data-structure invariants:** Use a code-level
  verifier when one exists for the language. In Go, do not hand-model a pure
  function in TLA+ when `go test -race`, `Fuzz*`, and property tests can test
  the real code directly.
- **Unbounded properties (must hold for every size N):** Use a proof assistant
  (e.g., Lean 4) only when a finite model bound cannot capture the failure mode;
  justify the higher maintenance cost to Brian before adopting it.

---

## Create mode

### 1. Choose the target from the code
Inspect the codebase first (including any `docs/state-machines/` reports or
row-claim SQL schemas). Ask Brian only what cannot be observed from code and
docs. Pick the promise where a break harms users most and tests reach least —
not the easiest target to model.

### 2. Write the model from the code
- Express each promise from specs, docs, or contracts as an explicit
  `INVARIANT` (safety) or temporal `PROPERTY` (liveness/progress).
- Write `Next` as a disjunction of named actions (e.g.,
  `ClaimRow \/ RenewLease \/ CompleteRow \/ ExpireLease`), each anchored to
  `file:line`, so TLC traces name every step clearly.
- Model intentional terminal states with an explicit stuttering action (e.g.,
  `Done == phase \in {"completed", "failed"} /\ UNCHANGED vars`) so TLC's
  deadlock check stays enabled and still catches real deadlocks.
- Keep model constants small enough for fast, routine reruns (seconds, not
  hours). Document every constant, `CONSTRAINT`, `ACTION_CONSTRAINT`, and
  `SYMMETRY` choice.

### 3. Wire pinned tooling and one command
- Pin the verifier version and checksum (e.g., `scripts/tools.sh` into
  `.tools/`) and add a `make prove-<area>` target that runs identically locally
  and in CI.
- Keep scratch outputs and TLC `states/` directories out of git (`.gitignore`
  or `mktemp -d`).

### 4. Prove it can fail (mutation gate)
- Plant a temporary scratch break matching the failure mode the property guards
  against (removed guard, reordered step, missing fencing check).
- Run `make prove-<area>` and confirm TLC catches it with the expected
  counterexample.
- Revert the scratch break and confirm the check returns to its true baseline
  (passing, or failing only on real findings you will report).

### 5. Generate the project-local verification skill
Create `.agents/skills/prove-<area>/SKILL.md` for an agent reading it cold
mid-change:
- Valid frontmatter (`name: prove-<area>` and a `description` stating the
  covered area and when to run it).
- Exact covered files and functions (`file:line`), plain-English properties,
  bounds and assumptions, and the **sync commit** (`git rev-parse --short HEAD`
  at which the model was confirmed true to the code).
- Exact run command (`make prove-<area>`), how to tell a real bug from model
  drift, and the instruction to advance the sync commit **only** after
  confirming the model matches the code at the new commit.
- No placeholders; use the repo's real paths, commands, and nouns.

Follow the generated skill once end-to-end before handing off to prove every
step runs cleanly.

---

## Maintain mode

When code changes without updating the model, a passing check describes code
that no longer exists. That stale pass is the most dangerous failure mode
because it looks like a proof.

### Outcomes (assign one per check)
- **`in sync`**: No change since the sync commit alters modeled behavior, and
  the check passes.
- **`updated`**: Covered code changed, the model/properties now match current
  code, and the check passes (verified able to fail).
- **`bug`**: The model accurately describes current code and the code breaks
  the property. This is a code finding, not drift. (A check can be both
  `updated` and `bug`.)
- **`blocked`**: The check could not be reconciled or run. State why and **do
  not** advance the sync commit.

### Steps
1. **Locate the checks.** Find `.agents/skills/prove-*/SKILL.md` (or the skill
   Brian named). Record each check's properties, covered files, bounds, run
   command, and sync commit. If no skill exists, stop and offer Create mode. If
   no sync commit is recorded, use the last commit that modified the
   verification files and state that assumption.
2. **Run as-is.** Run each check before editing anything. Record the baseline.
   A pass only confirms the old model held; a failure may be drift or a bug.
3. **Audit every change since the sync commit.** Diff covered files from the
   sync commit to `HEAD`, read commit messages, and search for renamed/moved
   functions and *new* code paths writing the same guarded state or tables.
   Classify each change against the model (never from the commit message alone):
   - *No effect* — formatting, comments, or unmodeled paths.
   - *Model drift* — an atomic step split into two, a guard moved, a branch or
     new writer was added/removed, or a value range changed.
   - *Intentional promise change* — backed by spec, doc, ADR, test, or commit
     evidence. Record old wording, new wording, and exact evidence.
   - *Bug candidate* — behavior changed with no evidence the promise changed.
4. **Update from the code, not from the result.** Update the model/harness from
   current `file:line` references *before* rerunning. Change a property only for
   an intentional promise change with cited evidence. Keep existing bounds
   unless the code change invalidates them; if a bound must shrink, state why.
5. **Rerun and judge.**
   - *Pass:* Re-run the mutation gate against the changed code path (plant a
     break, confirm the check catches it, revert) to prove the updated model
     did not lose its ability to fail.
   - *Fail:* Replay the counterexample step-by-step against real code. If any
     step cannot occur in code, it is a modeling bug — fix the model and report
     what was wrong. If every step is reachable in real code, it is a **bug**:
     name the introducing commit, state the harm in one sentence, and include a
     minimal repro test sketch in the report (without committing it to product
     code).
6. **Update the project-local skill.** Refresh covered `file:line` links,
   bounds, assumptions, and commands. Advance the sync commit to `HEAD` (never
   for `blocked` checks). Run the updated skill once end-to-end.

---

## Plain-English & Mermaid statechart reporting

Present every run so Brian can review state behavior and counterexamples
without reading TLA+:

### Passing statechart (when state space is readable)
- Draw a Mermaid `stateDiagram-v2` (or `flowchart TD`) aiming for **20 arrows
  or fewer**.
- Label states with domain/operator meaning (e.g., `Unclaimed`,
  `Claimed (lease active)`, `Lease expired, stale worker in flight`,
  `Completed`) — never raw variable dumps.
- Label arrows with observable events and bracketed conditions in plain English
  (e.g., `worker claims row [lease expired]`).
- Coarsen equivalent states if needed while keeping every reachable state
  connected and listing any collapsed details. If the full graph is too large
  (e.g., > 500 TLC states), report the exact TLC state count, draw a high-level
  phase diagram, and note what was summarized.

### Failing check (shortest bug path)
Run TLC in breadth-first mode (default) so every counterexample is a shortest
path. For each violated invariant or property, report:
1. **Broken promise & harm:** One plain sentence each.
2. **Mermaid shortest bug path:** A `flowchart LR` (or `sequenceDiagram` for
   multi-worker/goroutine races) showing each transition in plain domain words
   with `file:line` anchors and marking the violating state clearly.
3. **Numbered trace in code words:** One line per step, mapping each action to
   the exact code path.
4. **Real-code replay verdict:** Confirmed reachable bug (with introducing
   commit in Maintain mode and optional Go repro sketch) vs. model error fixed.

---

## Handoff

Give Brian a concise summary covering:
- **Outcome & sync commit:** (`created` / `in sync` / `updated` / `bug` /
  `blocked`, plus commits inspected in Maintain mode).
- **Target, tool, and command:** What was verified, which tool was chosen and
  why, exact bounds/assumptions, and the single command to rerun.
- **Mutation proof:** The planted break used to verify the check can fail.
- **Charts & findings:** Mermaid statechart and/or shortest bug path(s),
  explicitly separating model drift from real code bugs (and flagging if a
  previous pass was on a stale model).
- **Not covered:** Explicit list of exclusions and any adjacent code paths
  worth covering next.
