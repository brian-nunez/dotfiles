# Briefing Templates

Fill every section. Delete a section only when it truly does not apply. All
subagents run on the host harness's default model — never hardcode model IDs.

## Portable briefing moves (proven across harnesses)

- **State hard rules inline.** Rules left behind a pointer ("see AGENTS.md")
  get skimmed across handoffs.
- **Make "Done when" runnable.** Commands get executed; vague adjectives get
  claimed without running.
- **Make targets measurable.** A measurable target comes back measured.
- **Encourage explicit questions.** Tell workers to ask their caller on real
  ambiguity or BIG decisions instead of silently inventing workarounds.
- **Keep reviews unanchored and skeptical.** Do not trust the builder's claims
  on a re-review; require proof (`file:line`, command output, failing input)
  and name suspect categories when you want depth.

---

## Work brief (`.operate/briefs/<ticket-id>.md`)

```markdown
You are the <role> for <ticket-id>. Workspace: <absolute path>.
Write your report to `.operate/reports/<ticket-id>.md` (see `workspace.md`).

## Goal
<What to produce and why it matters, in two or three sentences.>

## Source of truth
<Absolute path or ref, e.g. "latest origin/main at <sha>". Name anything stale or sloppy to avoid.>

## Authority and boundaries
- Resolve everyday implementation decisions using principles and repo docs; log material choices in `.operate/decisions.md`.
- Questions are encouraged: if you hit real ambiguity, a spec-vs-code contradiction, or a BIG decision (boundaries, schemas, public APIs, auth/security, narrow guardrail exceptions, direct dependencies), stop and ask with options and a recommendation.
- Any routine interview gate in a skill you run is satisfied by this brief.
- <Git boundary, e.g. "Leave commits/pushes/PRs to downstream integration; leave git state clean" or "Commit on branch <name>".>
- <Scope fence, e.g. "touch only internal/foo; fix only these findings".>

## Inputs
<Files to read first; skills to follow by absolute path (~/.agents/skills/<name>/SKILL.md).>

## Hard rules
<Every rule that applies to the output, stated inline.>

## Done when
- <Runnable check with the exact command.>
- <Measurable target.>
- <Named outputs at named paths.>

## Reply
At most <N> lines mirroring `.operate/reports/<ticket-id>.md`: what changed, exact check results, material decisions, open questions, unverified items, and any 3-gate candidate systemic finding (or "None").
```

---

## Review brief (`.operate/reviews/r<N>-red-team.md`)

```markdown
You are an independent red-team reviewer of <deliverable>. Workspace: <absolute path>.
Your only write is <review file> (or reply directly if read-only). Leave everything else untouched.

## Under review
<Paths or git diff range.>

## Bar & oracle
<Specs, ADRs, godoc, acceptance criteria. Compare against documentation, not the implementation.>

## Review
1. Correctness & edge cases against <source of truth / oracle>.
2. Concurrency, resource safety, and security/trust boundaries.
3. Guardrails & test honesty (zero //nolint, zero t.Skip, no project-wide guardrail loosening, no circular tests).
4. Impact outside the diff (`what-breaks`: callers, build tags, persisted state, API compatibility).
<On a re-review: verify each earlier finding independently as resolved, partial, or open. Treat the builder's claims as unverified.>

Proof required (`file:line`, command output, or failing reproduction) for every finding. Drop unverified speculation.
Severity: blocker, major (a user or maintainer would notice), minor (worth fixing, not blocking).
PASS = zero blockers and zero majors. At most 3 optional improvements, outside the count.

## Reply
Verdict (PASS/FAIL), counts per severity, and one line per blocker or major with proof.
```
