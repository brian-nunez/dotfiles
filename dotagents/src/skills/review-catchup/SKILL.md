---
name: review-catchup
description: >-
  Trigger this only if the user says 'review catchup' or asks for the status of
  PRs reviewed by gh-dispatch, whether they can be approved, or which reviews
  missed the standard format.
---

# Review Catch-Up (PR Review Triage Brief)

Summarize every open PR reviewed by `gh-dispatch` and any PR that merged or
closed since the last check, so Brian can decide what to approve, re-review, or
inspect from this reply alone.

**No external writes until approved:** Running `gh-dispatch reviews`
acknowledges newly merged/closed PRs locally so they are not repeated, but
never approve a PR, merge, post GitHub comments, or run `gh-dispatch trigger`
until Brian explicitly confirms.

---

## 1. Gather Live Review State

1. Run `gh-dispatch --json reviews` (use `--peek` if Brian only wants a preview
   without acknowledging newly merged/closed PRs).
2. For each item in `open`:
   - Fetch live GitHub PR checks and review state read-only:
     `gh pr view <number> --repo <repo> --json reviewDecision,statusCheckRollup,mergeable,comments,reviews`
   - Inspect the review output from whichever native harness ran it:
     - **T3 Code (`t3code`):** read the final assistant message with
       `t3_thread_read` using `session_id` (if the thread lives on a linked
       machine, look up its `environmentId` via `t3_environment_links`). Always
       cite the thread by its `link` verbatim.
     - **Codex (`codex`):** read the matching session transcript under
       `~/.codex/sessions/` for `session_id` (if present locally) and check PR
       comments; include `resume_cmd` (`codex resume <session_id>` or
       `codex resume --include-non-interactive`).
     - **GitHub Copilot CLI (`copilot`):** read the matching session events
       under `~/.copilot/session-state/` (if present locally) and check PR
       comments; include `resume_cmd` (`copilot --resume`).
     - **Claude Code (`claude`):** read the matching `.jsonl` transcript under
       `~/.claude/projects/` for `session_id` (if present locally) and check PR
       comments; include `resume_cmd` (`claude --resume <session_id>`).
     - **Antigravity / custom `command` / `webhook`:** inspect PR comments and
       reviews from `gh pr view` and include `resume_cmd` if recorded.
   - Check whether the review contains the standard **Review Verdict** block:
     ```markdown
     ## Review Verdict
     - **Verdict:** `APPROVE` | `REQUEST_CHANGES` | `NEEDS_HUMAN`
     - **Blockers:** <count>
     - **Warnings:** <count>
     - **Summary:** <one-sentence takeaway>
     ```
3. Keep `completed` (`MERGED` / `CLOSED`) as a short one-time update section.

---

## 2. Classify Every Open PR

| Bucket | Criteria |
| :--- | :--- |
| **Ready to Approve** | Standard verdict is `APPROVE`, `Blockers: 0`, `stale: false`, CI green, no merge conflicts. |
| **Changes Needed** | Verdict is `REQUEST_CHANGES`, `Blockers > 0`, or CI failing. |
| **Stale** | New commits pushed since the last review (`stale: true`). Never place in **Ready to Approve**. |
| **Needs Human / Non-Standard** | Verdict is `NEEDS_HUMAN`, review omitted the standard verdict block (`NON-STANDARD`), or the dispatch errored / is still running. |

---

## 3. Write the Reply

1. **One-sentence opener** stating how many PRs are ready to approve, need
   changes/human eyes, or newly completed (if both `open` and `completed` are
   empty, say so and stop).
2. **Completed Since Last Check** (only when `completed` is non-empty): one
   short bullet per newly `MERGED` or `CLOSED` PR (never repeated on future
   runs).
3. **Open PRs** (single table, ordered riskiest / blocked first):
   `| PR | Repo | Harness | State | Verdict | CI | Summary & Session |`
   - Flag any review missing the standard verdict block explicitly as
     `NON-STANDARD` (never guess `APPROVE`).
   - Show the T3 Code thread `link` verbatim, or the native `resume_cmd` for
     Codex, Copilot, or Claude Code.
4. **Next Actions:** Ask Brian which calls to execute (for example:
   `approve #2`, `re-review #1` via `gh-dispatch trigger`, or inspect a
   session).

---

## Quick Check Before Replying

- [ ] No GitHub approvals, merges, comments, or `gh-dispatch trigger` runs executed without Brian's explicit approval.
- [ ] Every T3 Code thread is cited by its `link` verbatim; non-T3 harnesses include their native `resume_cmd`.
- [ ] Non-standard reviews are explicitly marked `NON-STANDARD` (never guessed as `APPROVE`).
- [ ] Stale PRs (`stale: true`) are never placed in **Ready to Approve**.
- [ ] Merged and closed PRs are only listed when returned in `completed` (reported once, then acknowledged).
