#!/usr/bin/env python3
"""Manage coding problem cards in the Mochi "Interview LeetCode / Problems" deck.

The API key is read from --key-file, MOCHI_API_KEY_FILE, or ~/.config/mochi/api-key.
"""

import argparse
import base64
import json
import os
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://app.mochi.cards/api"
ROOT = "Interview LeetCode"
PROBLEMS = "Problems"
DEFAULT_KEY_FILE = "~/.config/mochi/api-key"
MAX_ATTEMPTS = 5
LINK_HOSTS = {"neetcode": "neetcode.io", "leetcode": "leetcode.com"}
LINK_LABELS = {"neetcode": "NeetCode", "leetcode": "LeetCode"}
SEPARATOR = "\n\n---\n\n"
SPLIT_RE = re.compile(r"\r?\n---\r?\n")


class DrillError(Exception):
    pass


class Mochi:
    def __init__(self, key: str):
        self._auth = "Basic " + base64.b64encode(f"{key}:".encode()).decode()

    def request(self, method: str, path: str, body=None, **query):
        url = f"{API}{path}"
        if query:
            url += "?" + urllib.parse.urlencode(query)
        data = None if body is None else json.dumps(body).encode()
        headers = {
            "Authorization": self._auth,
            "Accept": "application/json",
            "Content-Type": "application/json",
        }
        for attempt in range(1, MAX_ATTEMPTS + 1):
            req = urllib.request.Request(url, data=data, headers=headers, method=method)
            try:
                with urllib.request.urlopen(req, timeout=30) as resp:
                    raw = resp.read()
                    return json.loads(raw) if raw.strip() else None
            except urllib.error.HTTPError as err:
                if err.code == 429 and attempt < MAX_ATTEMPTS:
                    time.sleep(2**attempt)
                    continue
                detail = err.read().decode(errors="replace").strip()
                raise DrillError(f"Mochi API {method} {path} failed ({err.code}): {detail or err.reason}") from err
            except urllib.error.URLError as err:
                raise DrillError(f"Mochi API request failed: {err.reason}") from err
        raise DrillError(f"Mochi API {method} {path} failed after {MAX_ATTEMPTS} attempts")

    def list_all(self, path: str, **query):
        seen = set()
        while True:
            page = self.request("GET", path, **query)
            docs = page.get("docs", [])
            yield from docs
            bookmark = page.get("bookmark")
            if not docs or not bookmark or bookmark in seen:
                return
            seen.add(bookmark)
            query["bookmark"] = bookmark

    def decks(self) -> list[dict]:
        return [d for d in self.list_all("/decks/") if not d.get("trashed?")]

    def cards(self, deck_id: str) -> list[dict]:
        cards = self.list_all("/cards/", **{"deck-id": deck_id, "limit": 100})
        return [c for c in cards if not c.get("trashed?")]


def read_key(path: str) -> str:
    try:
        key = Path(path).expanduser().read_text(encoding="utf-8").strip()
    except OSError as err:
        raise DrillError(f"cannot read key file {path}: {err.strerror}") from err
    if not key:
        raise DrillError("key file is empty")
    return key


def read_text_file(path: str, flag: str, *, allow_empty: bool = False) -> str:
    try:
        text = Path(path).expanduser().read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as err:
        raise DrillError(f"cannot read {flag} file {path}: {err}") from err
    if not allow_empty and not text.strip():
        raise DrillError(f"{flag} file is empty: {path}")
    return text


def check_link(site: str, url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    host = (parsed.hostname or "").removeprefix("www.")
    if parsed.scheme != "https" or host != LINK_HOSTS[site]:
        raise DrillError(f"--{site} must be an https://{LINK_HOSTS[site]} URL: {url}")
    return url


def normalize_title(raw: str) -> str:
    return " ".join(raw.split())


def split_card(content: str) -> tuple[str, str]:
    parts = SPLIT_RE.split(content, maxsplit=1)
    front = parts[0].strip()
    back = parts[1].strip() if len(parts) > 1 else ""
    return front, back


def join_card(front: str, back: str) -> str:
    if back:
        return f"{front}{SEPARATOR}{back}"
    return front


def title_of(card: dict) -> str:
    front, _ = split_card(card.get("content", ""))
    for line in front.splitlines():
        stripped = line.strip()
        if stripped:
            return stripped.lstrip("#").strip()
    return ""


def render_front(title: str, links: dict[str, str]) -> str:
    parts = [f"# {title}"]
    if links:
        parts.append(" · ".join(f"[{LINK_LABELS[site]}]({url})" for site, url in links.items()))
    return "\n\n".join(parts)


def render_back(solution: str, lang: str | None) -> str:
    code = solution.rstrip("\r\n")
    longest = max((len(match.group(0)) for match in re.finditer(r"`+", code)), default=0)
    fence = "`" * max(3, longest + 1)
    info = lang or ""
    return f"{fence}{info}\n{code}\n{fence}"


def find_deck(decks: list[dict], name: str, parent_id: str | None) -> dict | None:
    matches = [d for d in decks if d["name"] == name and d.get("parent-id") == parent_id]
    if len(matches) > 1:
        raise DrillError(f'more than one deck is named "{name}"')
    return matches[0] if matches else None


def require_problems_deck(mochi: Mochi) -> dict:
    decks = mochi.decks()
    root = find_deck(decks, ROOT, None)
    deck = root and find_deck(decks, PROBLEMS, root["id"])
    if not deck:
        raise DrillError(f'deck "{ROOT} / {PROBLEMS}" does not exist; run init')
    return deck


def ensure_deck(mochi: Mochi, decks: list[dict], name: str, parent_id: str | None) -> dict:
    deck = find_deck(decks, name, parent_id)
    status = "exists" if deck else "created"
    if not deck:
        body = {"name": name}
        if parent_id:
            body["parent-id"] = parent_id
        deck = mochi.request("POST", "/decks/", body)
    print(status, deck["id"], name, sep="\t")
    return deck


def tags_of(card: dict) -> set[str]:
    return set(card.get("tags") or []) | set(card.get("manual-tags") or [])


def resolve_card(cards: list[dict], card_id: str | None, title: str | None) -> dict:
    if card_id is not None:
        for card in cards:
            if card["id"] == card_id:
                return card
        raise DrillError(f"card not found in {PROBLEMS}: {card_id}")
    target = normalize_title(title or "").casefold()
    matches = [c for c in cards if normalize_title(title_of(c)).casefold() == target]
    if not matches:
        raise DrillError(f"card not found in {PROBLEMS}: {title}")
    if len(matches) > 1:
        ids = ", ".join(c["id"] for c in matches)
        raise DrillError(f"multiple cards match title {title!r} in {PROBLEMS}: {ids}; use --id")
    return matches[0]


def cmd_decks(mochi: Mochi, _args) -> None:
    for deck in mochi.decks():
        print(deck["id"], deck["name"], sep="\t")


def cmd_init(mochi: Mochi, _args) -> None:
    decks = mochi.decks()
    root = ensure_deck(mochi, decks, ROOT, None)
    ensure_deck(mochi, decks, PROBLEMS, root["id"])


def cmd_list(mochi: Mochi, _args) -> None:
    for card in mochi.cards(require_problems_deck(mochi)["id"]):
        print(card["id"], title_of(card), sep="\t")


def cmd_random(mochi: Mochi, args) -> None:
    cards = mochi.cards(require_problems_deck(mochi)["id"])
    if args.tag:
        wanted = set(args.tag)
        cards = [c for c in cards if wanted & tags_of(c)]
    if not cards:
        raise DrillError("no matching problems in the deck")
    front, _ = split_card(random.choice(cards).get("content", ""))
    print(front)


def cmd_problem(mochi: Mochi | None, args) -> None:
    title = normalize_title(args.title)
    if not title:
        raise DrillError("title is empty")
    links = {site: check_link(site, getattr(args, site)) for site in LINK_HOSTS if getattr(args, site)}
    solution = read_text_file(args.solution, "--solution")
    content = join_card(render_front(title, links), render_back(solution, args.lang))
    if args.dry_run:
        print(content)
        return
    deck = require_problems_deck(mochi)
    for card in mochi.cards(deck["id"]):
        if normalize_title(title_of(card)).casefold() == title.casefold():
            raise DrillError(f"already in {PROBLEMS}: {title} ({card['id']})")
    body = {"content": content, "deck-id": deck["id"], "manual-tags": args.tag}
    card = mochi.request("POST", "/cards/", body)
    print("added", card["id"], title, sep="\t")


def cmd_update(mochi: Mochi, args) -> None:
    if args.front is None and args.back is None and args.tag is None:
        raise DrillError("update requires at least one of --front, --back, or --tag")
    new_front = None if args.front is None else read_text_file(args.front, "--front").strip()
    new_back = None if args.back is None else read_text_file(args.back, "--back", allow_empty=True).strip()
    cards = mochi.cards(require_problems_deck(mochi)["id"])
    card = resolve_card(cards, args.id, args.title)
    front, back = split_card(card.get("content", ""))
    body = {}
    if new_front is not None or new_back is not None:
        if new_front is not None:
            front = new_front
        if new_back is not None:
            back = new_back
        body["content"] = join_card(front, back)
    if args.tag is not None:
        body["manual-tags"] = args.tag
    if args.dry_run:
        if "content" in body:
            print(body["content"])
        if "manual-tags" in body:
            print("manual-tags:", ", ".join(body["manual-tags"]))
        return
    updated = mochi.request("POST", f"/cards/{urllib.parse.quote(card['id'], safe='')}", body)
    merged = updated if isinstance(updated, dict) and updated.get("content") else {**card, **body}
    print("updated", card["id"], title_of(merged), sep="\t")


def cmd_delete(mochi: Mochi, args) -> None:
    cards = mochi.cards(require_problems_deck(mochi)["id"])
    card = resolve_card(cards, args.id, args.title)
    title = title_of(card)
    if args.dry_run:
        print("would delete", card["id"], title, sep="\t")
        return
    mochi.request("DELETE", f"/cards/{urllib.parse.quote(card['id'], safe='')}")
    print("deleted", card["id"], title, sep="\t")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--key-file", default=os.environ.get("MOCHI_API_KEY_FILE", DEFAULT_KEY_FILE))
    sub = parser.add_subparsers(required=True)

    sub.add_parser("decks", help="list all decks").set_defaults(run=cmd_decks)
    sub.add_parser("init", help="ensure the decks exist").set_defaults(run=cmd_init)
    sub.add_parser("list", help="list problem cards").set_defaults(run=cmd_list)

    pick = sub.add_parser("random", help="show the front of one random problem")
    pick.add_argument("--tag", action="append", default=[], help="match any given tag")
    pick.set_defaults(run=cmd_random)

    problem = sub.add_parser("problem", help="add a problem card")
    problem.add_argument("title")
    problem.add_argument("--solution", required=True, metavar="FILE", help="solution file for the back")
    problem.add_argument("--lang", help="optional code fence language")
    problem.add_argument("--neetcode", metavar="URL")
    problem.add_argument("--leetcode", metavar="URL")
    problem.add_argument("--tag", action="append", default=[])
    problem.add_argument("--dry-run", action="store_true", help="print the card without creating it")
    problem.set_defaults(run=cmd_problem)

    update = sub.add_parser("update", help="update an existing problem card")
    target = update.add_mutually_exclusive_group(required=True)
    target.add_argument("--id", metavar="ID", help="card ID")
    target.add_argument("--title", metavar="TITLE", help="exact card title")
    update.add_argument("--front", metavar="FILE", help="file replacing the front")
    update.add_argument("--back", metavar="FILE", help="file replacing the back")
    update.add_argument("--tag", action="append", default=None, help="replace manual tags")
    update.add_argument("--dry-run", action="store_true", help="print the change without updating")
    update.set_defaults(run=cmd_update)

    delete = sub.add_parser("delete", help="permanently delete a problem card")
    delete_target = delete.add_mutually_exclusive_group(required=True)
    delete_target.add_argument("--id", metavar="ID", help="card ID")
    delete_target.add_argument("--title", metavar="TITLE", help="exact card title")
    delete.add_argument("--dry-run", action="store_true", help="print the card without deleting it")
    delete.set_defaults(run=cmd_delete)

    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        skip_client = args.run is cmd_problem and args.dry_run
        mochi = None if skip_client else Mochi(read_key(args.key_file))
        args.run(mochi, args)
    except DrillError as err:
        print(f"error: {err}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
