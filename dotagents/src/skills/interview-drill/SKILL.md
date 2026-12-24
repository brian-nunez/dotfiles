---
name: interview-drill
description: >-
  Trigger this only if the user says 'interview drill' or asks to add, list,
  pick, update, or delete coding problem cards in the Mochi "Interview
  LeetCode" / "Problems" deck.
---

# Interview Drill

All Mochi work goes through [scripts/drill.py](scripts/drill.py). Never write
another script or call the Mochi API directly. If the script cannot do what is
needed, tell Brian and extend it here.

## Guardrails

- Use only text, code, and links Brian provides. Never invent card text,
  solutions, notes, or links.
- Never print, log, pass as a CLI argument, or commit the Mochi API key.
  The script reads `--key-file`, then `MOCHI_API_KEY_FILE`, then
  `~/.config/mochi/api-key`.
- Confirm with Brian before deleting anything in Mochi.

## Card format (`Interview LeetCode` / `Problems`)

- **Front:** `# <title>`, plus `[NeetCode](<url>) · [LeetCode](<url>)` for
  whichever links are provided.
- **Back:** the solution file from `--solution`, wrapped in a fenced code
  block.

## Commands

Requires Python 3.10 or later.

```bash
scripts/drill.py decks
scripts/drill.py init
scripts/drill.py list
scripts/drill.py random [--tag TAG]
scripts/drill.py problem "TITLE" --solution FILE [--lang LANG] \
  [--neetcode URL] [--leetcode URL] [--tag TAG] [--dry-run]
scripts/drill.py update (--id ID | --title "TITLE") \
  [--front FILE] [--back FILE] [--tag TAG] [--dry-run]
scripts/drill.py delete (--id ID | --title "TITLE") [--dry-run]
```

- `init` ensures `Interview LeetCode` and `Problems` exist and leaves all
  other decks alone.
- `problem` rejects a title that already exists in `Problems`.
- `update` replaces only the sides passed via `--front` / `--back` and
  replaces `manual-tags` when `--tag` is passed. It errors if `--title`
  matches zero or multiple cards.
- `delete` permanently deletes a card in `Problems`. It errors if `--title`
  matches zero or multiple cards.
- `--dry-run` prints the rendered output without sending a write request.
