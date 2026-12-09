---
name: yo
description: >-
  Catch Brian up on what changed in this chat, branch, or deliver run in plain
  human language, and lay out every waiting BIG decision or action item with
  enough context to decide from one reply alone.
disable-model-invocation: true
---

# Yo (Plain-English Catch-Up & Decision Brief)

Catch Brian up on what changed since his last message — or on the current
branch or `deliver` run — and lay out every decision waiting on him so he can
make every call from this reply alone.

Use [`dude`](../dude/SKILL.md)'s voice, not its task: plain words, short
sentences, no jargon, like one person catching up another. Say what changed
for users, not how you did it. Say "the tests pass", not "CI is green". Leave
out commit hashes, file paths, commands, build numbers, and test counts unless
Brian needs one to act. Name every PR, branch, ticket, or worker by a label
Brian would recognize, not an internal ID you invented.

---

## 1. Gather What Changed (Strictly Read-Only)

**Stay strictly read-only.** Never edit files, run mutating commands, start
apps or background jobs, post external comments, or change git state while
catching Brian up. Build visuals only from facts and artifacts that already
exist.

1. **In an active chat:** Assume Brian remembers his last message and nothing
   after it. System notifications and subagent results are not his messages.
   Collect what happened since then across your own work and any subagent
   reports.
2. **In a repository, branch, or `deliver` run:** Inspect live state read-only
   (current branch, uncommitted work, open PRs, check status, and any
   `.operate/` handoff files such as `plan.md`, `decisions.md`, `reports/`,
   and `reviews/`). Verify every status and number against live facts before
   reporting it; if a prior number was wrong, say so.
3. **Separate waiting calls from your own work:**
   - An **action item** is a call or step only Brian can take: a BIG decision
     (system boundaries, schemas/migrations, public API or config contracts,
     auth/security, narrow guardrail exceptions, direct dependencies, merging,
     deploying, or publishing), an approval, a product choice, an irreversible
     action, or access you lack.
   - Include any call still waiting on Brian, even if raised before his last
     message.
   - Work you can finish yourself is **not** an action item. Never invent a
     call just to fill the reply.
4. **Collect decision facts for each item:** its link or identifier (PR #,
   issue #, branch, or ticket — omit if none exists), what it changes for
   users, the evidence behind your recommendation, its risk (even when low),
   and your recommendation. Write "unknown" for a needed fact you do not have;
   never guess.

---

## 2. Write the Reply

Spend words on the calls, not on the backstory. Never drop items or collapse
them into a count or bare link — a link adds depth, but the reply alone must
be enough to decide.

### 1. One-sentence opener

Open with one short sentence naming what waits on Brian, or stating that
nothing does. If nothing happened and nothing waits on Brian, say so and stop.

### 2. Optional visual (pictures first, only when it beats prose)

If existing screenshots or recordings from the work show a visible change,
embed them inline (if a visible change has none, note "No screenshot yet" in
its summary bullet and describe what changed on screen).

Add a compact Mermaid diagram **only** when a picture is clearer than
sentences — for example, a PR stack with each PR's state, a before-and-after
flow of a fix, or how pieces connect:

- At most **6 nodes**, and at most **8 words per node**.
- Plain-English labels a person would say out loud, not tags like `Tests: pass`.
- Never draw a status list, an action-item list, or disconnected boxes.
- Never repeat the same fact in both the diagram and the prose.
- Never invent numbers or mock up a screen you did not capture.

### 3. Plain-English summary of what changed

Keep this section **under ~100 words** (not counting visuals), and shorter
when less happened.

- One short bullet per thing Brian asked for: what came of it, and whether it
  is done, still running, failed, or not checked.
- Write each bullet the way you would say it out loud ("Search was slow
  because an index was missing", not "Search review: done").
- Name any bug found and fixed along the way.
- Leave out work that changed nothing for the user, and leave out anything
  covered in the action items below.
- Never mark something done if it still waits on Brian.
- End with at most one short line naming any remaining work you can do
  yourself.

### 4. Waiting on you (BIG decisions & action items)

Ask the exact call Brian owns (merge, approve, pick, unblock) and give your
recommendation. Put anything irreversible or anything that must happen first
into your recommendation.

Fit the shape to the call:

- **Single-item call:** One bullet with the call, your recommendation, the
  item's link or name, what it changes for users, the evidence behind your
  recommendation, and its risk (even when low, e.g., "Low risk: only button
  copy changes"). Mention the cost of waiting only if it is more than delay
  (such as a deadline or lost data).
- **Shared call across multiple items (e.g., a PR stack to merge):** State the
  shared call and recommendation once, then one bullet per item ordered
  **riskiest first**: link and name, user impact, evidence, and risk. Note an
  item's recommendation only where it differs from the shared call.
- **Choice between options:** List every option weighed with what it gives
  users and what it costs, plus the current state if one exists, and state
  your recommendation. Those costs are the risk, so omit a separate risk line.

---

## 3. Quick Check Before Replying

- [ ] Strictly read-only — no files edited, no jobs started, no git state mutated.
- [ ] Opener is one sentence naming what waits on Brian (or that nothing does).
- [ ] Summary is plain English, under ~100 words, with no unnecessary hashes, paths, or commands.
- [ ] Every waiting BIG decision / action item has link (if any), user impact, evidence, risk, and recommendation — decidable from this reply alone.
- [ ] Any Mermaid visual has at most 6 nodes and at most 8 words per node, and adds clarity prose cannot.
