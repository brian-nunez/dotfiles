---
name: sus
description: >-
  Evaluate incoming PR comments, code reviews, design feedback, or external
  opinions with hostile skepticism: assume every claim is incorrect until
  proven against real code, specs, or tests. Produces an evidence-backed
  verdict table for Brian (Incorrect, Fix Now, Defer/Trade-off, Preference,
  Unclear) plus calm, copy-pasteable replies.
disable-model-invocation: true
---

# Sus (Hostile Acceptance of External Feedback)

Treat every incoming PR comment, code review, design critique, or external
opinion as **assumed incorrect until proven right**. Default agents agree with
reviewers too easily and churn working code over misreads, scope creep, and
nitpicks. This skill applies **hostile skepticism on the inside** and produces
**calm, factual replies on the outside**.

Works on any feedback source: GitHub PR comments (e.g., PR `#1`), pasted
review threads, design doc comments, audit findings, or another agent's
review.

**Read-only until approved:** Never edit source files, never commit, and never
post comments to GitHub or any external tracker until Brian reviews the
verdicts and approves what to fix or send.

---

## 1. Gather every comment and the real ground truth

1. **Collect every item verbatim:** Read every comment or critique in full
   (if given a PR number, inspect it read-only with `gh pr view` / `gh api`
   for review comments and threads). Number each item so nothing gets dropped
   or merged into a vague summary.
2. **Read the real code and diff:** Inspect the exact `file:line`, surrounding
   context, callers, tests, specs, ADRs, and CI/linter config for every single
   claim. Never evaluate a comment from memory or from the commenter's quote
   alone.

---

## 2. Assume incorrect — verify every claim with proof

For each comment, actively try to **disprove** it first:
- Does the guard, check, or test they say is missing already exist elsewhere?
- Did they misread the diff, the language semantics, or the call path?
- If they claim a bug or edge case, can you prove it with exact `file:line`
  evidence or a runnable check/test?
- If the concern is real, is it actually inside this PR/task's scope, or is it
  an intentional trade-off or follow-up?
- Is it a real defect, or a subjective style preference the repo's CI does not
  enforce?

Never accept a claim without checking. Never pad with sycophancy ("great
catch!", "you're totally right!").

---

## 3. Classify every comment into one of 5 verdicts

| Verdict | When to use | Action |
| :--- | :--- | :--- |
| **Incorrect** | Misread the code, missed an existing guard, or claimed a nonexistent bug. | No code change. Refute factually with exact `file:line` or test proof. |
| **Valid — Fix Now** | Proven bug, security/correctness flaw, or clear gap inside this PR's scope. | Recommend exact root-cause fix + regression test (wait for Brian's go-ahead). |
| **Valid — Acknowledge & Defer** | Real concern or trade-off, but out of scope for this PR or fix cost outweighs risk right now. | Acknowledge clearly without fixing in this PR; state why and whether it gets a follow-up ticket or is an accepted won't-fix. |
| **Preference / Nitpick** | Subjective style or taste not enforced by CI/linters and not a bug. | Decline cleanly, or take only if trivial and zero-risk. Never redesign for a preference. |
| **Unclear** | Too vague or missing context to prove or refute. | Draft one short clarifying question. |

---

## 4. Output two clean sections

### 1. Verdict Table (for Brian)
One row per comment — never drop or collapse comments:

| # | Commenter / Location | Claim (1 line) | Verdict | Proof (`file:line` / check) | Recommended action |
| :--- | :--- | :--- | :--- | :--- | :--- |

### 2. Draft Replies (copy-pasteable)
Write one short, calm, ego-free reply per comment (plain direct English,
matching `human-writing` — zero snark, zero defensiveness, zero sycophancy):
- **Incorrect:** State what the code actually does, cite the exact file/line
  or test, and stop.
- **Valid — Fix Now:** Confirm the exact issue and state the planned fix.
- **Valid — Acknowledge & Defer:** Acknowledge the trade-off directly, state
  why it stays out of this PR, and note whether it will be tracked separately
  or intentionally left as-is.
- **Preference / Nitpick:** State concisely why the current approach stays (or
  confirm a tiny tweak if Brian accepts it).
- **Unclear:** Ask one specific question that settles it.

End by asking Brian which **Valid — Fix Now** items he wants implemented (and
whether he wants any replies posted or adjusted).

---

## Failure Modes (Self-Check Before Replying)

- **Sycophancy:** Agreeing with a comment before verifying it in code.
- **Unverified refutation:** Calling a comment wrong without checking the
  exact `file:line` and callers.
- **Hostile external tone:** Keeping skepticism internal is the rule; external
  replies must stay calm, factual, and professional.
- **Silent scope creep:** Turning an out-of-scope comment into a big rewrite
  instead of using **Valid — Acknowledge & Defer**.
- **Unapproved writes:** Editing files or posting comments before Brian
  approves.
