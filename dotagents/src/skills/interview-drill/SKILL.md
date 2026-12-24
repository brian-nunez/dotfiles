---
name: interview-drill
description: >-
  Add coding-interview cards to Brian's Mochi deck "Interview LeetCode" with a
  bundled script: problems to re-implement from scratch (NeetCode or LeetCode
  links) and theory questions (steps, complexity, trade-offs). Also picks a
  random saved problem to solve and recommends gaps to cover next. Use when
  Brian says to add a NeetCode or LeetCode problem or an interview question to
  Mochi, asks for a random problem, or asks what to drill next.
disable-model-invocation: true
---

# Interview Drill

All Mochi work goes through [scripts/drill.py](scripts/drill.py). Never write
another script or call the Mochi API directly. If the script cannot do what is
needed, tell Brian and extend it here.

The deck "Interview LeetCode" has two subdecks:

- **Problems:** links on the front, Brian's own solution on the back.
- **Theory:** question on the front, answer on the back.

## Commands

Run the script by its path inside this skill directory. It needs only Python
3.10 or later.

```bash
scripts/drill.py list
scripts/drill.py random [--tag heap]
scripts/drill.py problem "Merge K Sorted Lists" --neetcode URL --leetcode URL \
  --solution FILE --tag heap
scripts/drill.py update "Merge K Sorted Lists" --solution FILE
scripts/drill.py theory "What are the steps in quicksort?" "1. Pick a pivot..." \
  --tag sorting
scripts/drill.py init
```

- `--solution` takes a file, or `-` for stdin.
- `update` replaces the back of an existing problem and keeps the front.
- `--dry-run` on `problem` and `theory` prints the card without sending it.
- `init` creates any missing decks and leaves existing ones alone.
- A title already in the same subdeck is rejected. Report it and move on.

## Adding a problem

1. Add only problems Brian names or approves. An explicit request to add one is
   approval, so do not ask again.
2. Use the links Brian gives. NeetCode is primary and LeetCode is optional.
   NeetCode slugs often differ from LeetCode slugs, and neither site can be
   checked reliably with a plain fetch. If you supply a link yourself, say it
   is unverified and ask Brian to click it.
3. The back is the code Brian pastes, unchanged, and nothing else. Never write
   or edit the solution. If it is missing, ask for it. Never put a hint in the
   title.
4. Tag by pattern in lowercase: `heap`, `linked-list`, `sliding-window`. Run
   `list` first when unsure whether a card exists.

## Adding a theory question

1. Ask one thing per card. Split "steps and complexity" into two cards.
2. If Brian gives no answer, draft a short one and show it before adding.
3. Implementation belongs in Problems. Steps, invariants, complexity, and
   trade-offs belong in Theory.

## Random problem

Run `random` and relay the front as printed. Do not reveal the pattern, tags,
or solution unless Brian asks.

## Recommending

After adding a card, or when asked what is next, compare `list` with
[references/coverage.md](references/coverage.md) and suggest up to three gaps,
each with a one-line reason. Suggestions are never added without a yes.

## API key

The script reads `--key-file`, then `MOCHI_API_KEY_FILE`, then
`~/.config/mochi/api-key`. Never print the key, pass it as an argument, or
commit it. If the file is missing, ask Brian to restore it.
