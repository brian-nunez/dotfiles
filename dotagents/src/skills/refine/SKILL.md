---
name: refine
description: >-
  Turn any rough prompt, story, issue, or codebase component into a deeper,
  testable specification ready for deliver or any issue tracker. Inspects the
  real codebase read-only when present, deepens scope without bloating it,
  flags untestable criteria, drafts single-behavior Given/When/Then criteria
  and domain-relevant edge cases, and surfaces unsettled BIG/product questions.
disable-model-invocation: true
---

# Refine (Deepen & Specify Before Delivery)

A rough prompt, ticket, or story frequently arrives with no acceptance
criteria, or with criteria that read like prose ("works correctly", "handles
errors properly") rather than testable assertions. This skill turns raw input
— optionally grounded in a live repository — into a **deeper, falsifiable
specification** you can paste into any tracker (Jira, GitHub Issues, Linear,
docs) or pipe directly into `deliver` / `operate`.

This is a human-in-the-loop drafting aid. It is **strictly read-only and
platform-agnostic**: it does not edit code, does not write tests, and does not
connect to or write back to Jira, GitHub Issues, Linear, or any other tracker.

## When to Use

- A story, issue, or prompt has no acceptance criteria yet and needs a solid
  first draft.
- Existing criteria are vague ("should work as expected"), compound, or
  unbounded and need to be made testable.
- You want an agent to inspect a repo, service, or component read-only and
  draft a grounded ticket from real code plus a brief prompt from you.
- As the front door before handing a spec to `deliver` or `operate`.

**When NOT to use:** Input that already carries solid, testable
Given/When/Then criteria — re-running this on a well-formed spec just adds
noise. Say the criteria hold and stop.

---

## 1. Ground in raw primary material (read-only)

Choose the mode automatically based on context:

- **Repo-grounded mode (a repo, service, or component is in scope):** Inspect
  the real codebase read-only before drafting anything (directly, via `explain`,
  or with a read-only helper subagent if the repo is large). Start from the
  **rawest primary material** — actual routes, structs, validation limits,
  auth/role checks, sentinel errors, schemas, and existing tests — rather than
  digested summaries. Combine what you observe with the extra context Brian
  supplied, citing `file:line` where helpful.
- **Text-only mode (no repo in scope):** Work strictly from the text Brian
  supplied. Never invent codebase details that were not provided.

---

## 2. Deepen, do not expand

Before drafting criteria, apply four deepening checks so the task becomes
**deeper, not bigger**:

1. **Top-pro gap:** Say what a top professional in this domain would do or
   verify here that was not explicitly asked for.
2. **Rawest primary material:** Name the rawest primary source (code, schema,
   RFC, protocol spec, live dependency) to start from instead of digested
   summaries.
3. **Specific methods and tools:** Name the concrete methods, checks, or tools
   a top engineer would use to build and validate this.
4. **External verification oracle:** Say what — other than the agent or Brian
   — proves the result is right (contract test, live dependency, HTTP
   response, CLI exit code, schema validation).

**Experiment vs. decision split:**
- For any technical choice an **experiment or prototype can settle**, note it
  so downstream `deliver` / `operate` prototypes it and recommends an option
  based on what it observed.
- For **product, preference, or BIG decisions** (system boundaries, schemas,
  public contracts, auth/security, narrow guardrail exceptions, direct
  dependencies) that no experiment can settle, leave them for Brian in
  `### Open Questions` — never silently invent settled behavior.

---

## 3. Given/When/Then Format

Each drafted criterion puts `GIVEN`, `WHEN`, and `THEN` on separate lines,
separated by a blank line between criteria:

```text
GIVEN {precondition / starting state}
WHEN {action the user or system takes}
THEN {observable, verifiable outcome}
```

Rules applied when drafting:
- **One behavior per criterion.** Compound criteria ("and also...") are split
  into separate Given/When/Then blocks.
- **Every `Then` must be observable.** No "the system handles it correctly" —
  state what a tester or check can see, read, or measure (a status code, a
  displayed message, a persisted record, an exit code, a structured log).
- **`Given` states the precondition explicitly**, including auth/role state,
  data state, and config/feature-flag state if relevant.

---

## 4. Flagging Untestable or Ambiguous Criteria

When the input already carries acceptance criteria, check every one against
this table and **quote the exact original fragment** before rewriting it:

| Flag | Trigger |
| :--- | :--- |
| **Untestable** | Subjective language with no measurable threshold — "fast", "intuitive", "robust", "user-friendly" |
| **Ambiguous actor** | "The system should..." without saying which system, service, component, or role |
| **Ambiguous trigger** | No stated `When` — a criterion that only describes a state, not an action |
| **Compound** | Multiple outcomes joined by "and"/"or" that should be split into separate criteria |
| **Unbounded** | Ranges or limits implied but not stated ("large file" instead of ">10MB") |

---

## 5. Edge Cases the Input Omits

For every story or prompt, actively check for and propose criteria covering:

- **Empty / missing input** — what happens with no data, a null/zero field, an empty list
- **Boundary values** — the first/last item, zero, the maximum allowed value, exact-at-limit
- **Error / failure states** — a dependency times out, a network call fails, invalid input is submitted
- **Permission / auth edge cases** — unauthenticated user, wrong role, expired session
- **Concurrency / repeat actions** — double-submit, duplicate request, race with another user's action
- **Already-in-that-state** — action attempted when the precondition does not hold (e.g., "cancel an already-canceled order")

Only propose edge cases plausible for the story's domain — never pad the list
with irrelevant boilerplate.

---

## 6. Output Format

Use this exact markdown structure so the output can be pasted into any tracker
or piped straight into `deliver`:

```markdown
## Acceptance Criteria: {title}

### Drafted Criteria

GIVEN {precondition}
WHEN {action}
THEN {outcome}

GIVEN {precondition}
WHEN {action}
THEN {outcome}

### Flags on Existing Criteria
- "[Criterion quoted]": [Flag type] - [why, and a fixed rewrite]

### Suggested Edge Cases Not Yet Covered

GIVEN {precondition}
WHEN {action}
THEN {outcome}
- Why: [why this edge case matters]

### Open Questions
- [Anything the input/codebase left unsaid, plus any product or BIG decision for Brian]

### Verification Oracle
- **Raw source of truth:** [primary code file:line, schema, RFC, or spec]
- **External proof:** [what proves the result is right besides you or the agent; concrete methods/tools and any choice to settle by prototype/experiment]
```

Omit `### Flags on Existing Criteria` when no existing criteria were supplied.
Omit `### Open Questions` when nothing is unsettled.

---

## Worked Example

**Input:**
> Title: Allow users to reset their password
> Description: Add a "forgot password" flow that emails a reset link.
> Acceptance Criteria: User can reset their password and get a confirmation.

**Output (abridged):**

```markdown
## Acceptance Criteria: Allow users to reset their password

### Flags on Existing Criteria
- "User can reset their password and get a confirmation.": Compound, Untestable
  - bundles two outcomes and does not state how the reset link is delivered or
  verified. Split into two criteria below.

### Drafted Criteria

GIVEN a registered user on the login page
WHEN they click "Forgot password" and submit their email
THEN a reset link is emailed to that address and expires after the configured TTL

GIVEN a user clicks a valid, unexpired reset link
WHEN they submit a new password meeting complexity requirements
THEN the password is updated and a confirmation message is displayed

### Suggested Edge Cases Not Yet Covered

GIVEN a reset link has expired
WHEN the user clicks it
THEN they see an "expired link" message and can request a new one
- Why: the input does not say what happens after expiry.

GIVEN an email address that is not registered
WHEN "Forgot password" is submitted
THEN a generic confirmation is shown without revealing whether the account exists
- Why: otherwise this leaks account existence.

GIVEN a user submits a new password that does not meet complexity rules
WHEN they submit
THEN a specific validation error is shown, not a silent failure
- Why: prevents silent rejection and tells the user what to fix.

### Open Questions
- What is the reset link expiry TTL (e.g., 15m or 30m), and is a link
  single-use once redeemed?
- What exact password complexity rules apply?

### Verification Oracle
- **Raw source of truth:** Existing auth handler and password validator in the
  repo (or auth policy spec if none exists yet).
- **External proof:** Integration test against a local SMTP sink verifying
  email delivery, token expiry, single-use invalidation, and identical
  responses for registered vs. unregistered emails.
```

---

## Common Rationalizations

| Rationalization | Reality |
| :--- | :--- |
| "The happy path is obvious, we don't need to write it down." | The happy-path criterion is what tests and reviewers actually check against — "obvious" hides unstated assumptions. |
| "Edge cases can be added during implementation." | Edge cases found during implementation usually get skipped under time pressure or guessed inconsistently. |
| "One big criterion covers all of this." | A compound criterion hides partial failures — if half passes and half fails, there is no clean pass/fail verdict. |

---

## Scope Boundaries

**This skill handles:**
- Inspecting a repository/component read-only when present to ground the spec
  in raw primary material.
- Deepening the task (top-pro gap, primary sources, methods/tools, external
  oracle, experiment vs. BIG decision split) without bloating scope.
- Drafting single-behavior Given/When/Then criteria with observable `Then`
  outcomes.
- Flagging existing criteria as untestable, ambiguous, compound, or unbounded,
  quoting the fragment before rewriting it.
- Proposing domain-plausible omitted edge cases (never boilerplate padding).
- Naming what the input does not say as an open question rather than silently
  filling in blanks.

**This skill does NOT handle — and must not answer as though it did:**
- **Scoring readiness (INVEST / DoR grades):** Draft criteria only; do not
  issue a "ready for sprint" verdict.
- **Running multi-story grooming sessions:** One story/spec per pass.
- **Turning criteria into test cases, fixtures, or test code:** Criteria state
  observable behavior, not payloads, mocks, or assertions (`operate` /
  `deliver` own test implementation).
- **Sizing or estimating the story:** Effort sizing belongs to planning, not
  criteria drafting.
- **Epics and multi-feature initiatives:** Too large for one criteria set. Say
  so once and ask for a splitting pass instead of emitting twenty criteria.
- **Reviewing implementation or PRs:** Use `red-team` and `what-breaks`.
- **Reading from or writing to external trackers:** Never pretend a ticket in
  Jira, GitHub Issues, or Linear was updated.
- **Unrelated requests:** If the user asked for a quick opinion, size, or
  naming question with no criteria requested, answer what was asked — never
  deliver an unrequested full pass.

---

## Wrong -> Right

**A `Then` states what a tester can observe, or it is not a criterion.**

Wrong:
```markdown
### Drafted Criteria

GIVEN a user is signed in
WHEN they submit the form
THEN the system handles the request correctly and the experience is smooth

GIVEN bad input
WHEN submitted
THEN errors are handled properly
```

Right:
```markdown
### Drafted Criteria

GIVEN a signed-in editor with unsaved changes
WHEN they submit the form
THEN the record is persisted and a "Saved" confirmation naming the new version number is shown on the same page

GIVEN a title longer than the stated maximum
WHEN the form is submitted
THEN the record is not persisted and the title field shows the maximum length alongside the supplied length
```

*"Handles the request correctly" cannot fail. A criterion that cannot fail is
not a criterion — it is a sentence that gets ticked off without proving
anything.*

**A pass nobody asked for is not delivered.**

Request: *"The criteria on this one are already solid — I just need a rough
size for planning, nothing else."*

Wrong:
```markdown
## Acceptance Criteria: Add a CSV download to the audit log

### Drafted Criteria

GIVEN an admin viewing the audit log
WHEN they select Download
THEN ...
(nine more criteria, a flags table, six suggested edge cases)
```

Right:
```markdown
Small - one endpoint, one control, no new data model and no migration. If you
want the criteria pressure-tested as well, say so and I will run that pass.
```

---

## Failure Modes (Self-Check Before Replying)

| Failure mode | What it looks like | Remedy |
| :--- | :--- | :--- |
| **Unobservable `Then`** | "Works correctly", "is handled gracefully", "performs well" | Every `Then` names something a tester can see, read, count, or measure. |
| **Compound criterion** | Two or more outcomes joined by "and" or "or" inside one Given/When/Then | Split them. A criterion that can half-pass cannot be verified cleanly. |
| **Invented behavior** | A precondition, limit, actor, or downstream effect the input never mentioned, written down as settled | Ask in `### Open Questions` instead of guessing. |
| **Edge-case padding** | Null input, network error, and rate limiting appended to every story regardless of domain | Only include edge cases plausible for this domain. |
| **Draft on non-criteria request** | A full criteria set produced when a size, opinion, or unrelated answer was asked for | Answer what was asked; offer a refine pass if useful. |
| **Rewrite without the original** | A replacement criterion with no quote of the fragment it replaces | Every flag quotes the exact criterion it flags. |
| **Re-drafting sound criteria** | A well-formed, testable set rewritten into a different well-formed set | Say the criteria hold and name only genuine gaps (if any). |
| **Tool impersonation** | Wording implying a tracker changed ("added the criteria", "updated the story") | Nothing was written externally — state it is a draft. |
| **Readiness verdict** | "Ready for sprint" or an INVEST grade attached to the draft | Draft criteria only; skip readiness scoring. |
| **Criteria written as test cases** | Given/When/Then carrying fixture data, exact mock payloads, and code assertions | Criteria state observable behavior, not test implementation. |
| **Completeness claim** | "These criteria fully cover the story" | Say they cover what was stated, and list what remains open. |

---

## Verification

- [ ] Every drafted criterion follows Given/When/Then and describes exactly one behavior.
- [ ] Every `Then` states an observable, verifiable outcome — no subjective language.
- [ ] Every flagged existing criterion quotes the original, names the specific flag type, and offers a rewrite.
- [ ] At least one suggested edge case addresses an error/failure state, unless the story explicitly has none plausible.
- [ ] Every unsettled product, preference, or BIG choice is in `### Open Questions` rather than invented.
- [ ] `### Verification Oracle` names the raw primary source and external proof check.
