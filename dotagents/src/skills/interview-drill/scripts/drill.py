#!/usr/bin/env python3
"""Add interview coding problems and theory questions to Mochi.

The API key is read from --key-file, MOCHI_API_KEY_FILE, or ~/.config/mochi/api-key.
"""

import argparse
import base64
import json
import os
import random
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://app.mochi.cards/api"
ROOT = "Interview LeetCode"
PROBLEMS = "Problems"
THEORY = "Theory"
DEFAULT_KEY_FILE = "~/.config/mochi/api-key"
MAX_ATTEMPTS = 5
LINK_HOSTS = {"neetcode": "neetcode.io", "leetcode": "leetcode.com"}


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
                    return json.load(resp)
            except urllib.error.HTTPError as err:
                if err.code == 429 and attempt < MAX_ATTEMPTS:
                    time.sleep(2**attempt)
                    continue
                detail = err.read().decode(errors="replace")[:500]
                raise DrillError(f"{method} {path} returned {err.code}: {detail}") from err
            except urllib.error.URLError as err:
                raise DrillError(f"{method} {path} failed: {err.reason}") from err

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

    def decks(self):
        return [d for d in self.list_all("/decks/") if not d.get("trashed?")]

    def cards(self, deck_id: str):
        cards = self.list_all("/cards/", **{"deck-id": deck_id, "limit": 100})
        return [c for c in cards if not c.get("trashed?")]


def read_key(path: str) -> str:
    try:
        key = Path(path).expanduser().read_text().strip()
    except OSError as err:
        raise DrillError(f"cannot read key file {path}: {err.strerror}") from err
    if not key:
        raise DrillError("key file is empty")
    return key


def check_link(site: str, url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    host = (parsed.hostname or "").removeprefix("www.")
    if parsed.scheme != "https" or host != LINK_HOSTS[site]:
        raise DrillError(f"--{site} must be an https://{LINK_HOSTS[site]} URL: {url}")
    return url


def title_of(card: dict) -> str:
    first_line = card.get("content", "").strip().split("\n", 1)[0]
    return first_line.lstrip("# ").strip()


def read_solution(path: str) -> str:
    try:
        code = sys.stdin.read() if path == "-" else Path(path).expanduser().read_text()
    except OSError as err:
        raise DrillError(f"cannot read solution file {path}: {err.strerror}") from err
    if not code.strip():
        raise DrillError("solution is empty")
    if "```" in code:
        raise DrillError("solution must be plain code without ``` fences")
    return code.strip("\n")


def render_front(title: str, links: dict[str, str]) -> str:
    labels = {"neetcode": "NeetCode", "leetcode": "LeetCode"}
    front = [f"# {title}", "Implement it from scratch. No notes, no hints."]
    if links:
        front.append(" · ".join(f"[{labels[s]}]({u})" for s, u in links.items()))
    return "\n\n".join(front)


def front_of(card: dict) -> str:
    return card["content"].split("\n---\n", 1)[0].strip()


def with_solution(front: str, solution: str) -> str:
    return f"{front}\n\n---\n\n```\n{solution}\n```"


def find_deck(decks: list[dict], name: str, parent_id: str | None) -> dict | None:
    matches = [d for d in decks if d["name"] == name and d.get("parent-id") == parent_id]
    if len(matches) > 1:
        raise DrillError(f'more than one deck is named "{name}"')
    return matches[0] if matches else None


def require_section(mochi: Mochi, name: str) -> dict:
    decks = mochi.decks()
    root = find_deck(decks, ROOT, None)
    deck = root and find_deck(decks, name, root["id"])
    if not deck:
        raise DrillError(f'deck "{ROOT} / {name}" does not exist; run init')
    return deck


def add_card(mochi: Mochi | None, section: str, title: str, content: str, args) -> None:
    if args.dry_run:
        print(content)
        return
    deck = require_section(mochi, section)
    for card in mochi.cards(deck["id"]):
        if title_of(card).casefold() == title.casefold():
            raise DrillError(f"already in {section}: {title} ({card['id']})")
    body = {"content": content, "deck-id": deck["id"], "manual-tags": args.tag}
    card = mochi.request("POST", "/cards/", body)
    print("added", section, card["id"], title, sep="\t")


def cmd_decks(mochi: Mochi, _args) -> None:
    for deck in mochi.decks():
        print(deck["id"], deck["name"], sep="\t")


def cmd_init(mochi: Mochi, _args) -> None:
    decks = mochi.decks()
    root = ensure_deck(mochi, decks, ROOT, None)
    for section in (PROBLEMS, THEORY):
        ensure_deck(mochi, decks, section, root["id"])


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


def cmd_list(mochi: Mochi, _args) -> None:
    for section in (PROBLEMS, THEORY):
        for card in mochi.cards(require_section(mochi, section)["id"]):
            print(section, card["id"], title_of(card), sep="\t")


def cmd_random(mochi: Mochi, args) -> None:
    cards = mochi.cards(require_section(mochi, PROBLEMS)["id"])
    if args.tag:
        cards = [c for c in cards if set(args.tag) & set(c.get("tags") or [])]
    if not cards:
        raise DrillError("no matching problems in the deck")
    print(front_of(random.choice(cards)))


def cmd_problem(mochi: Mochi | None, args) -> None:
    title = " ".join(args.title.split())
    links = {s: check_link(s, getattr(args, s)) for s in LINK_HOSTS if getattr(args, s)}
    content = with_solution(render_front(title, links), read_solution(args.solution))
    add_card(mochi, PROBLEMS, title, content, args)


def cmd_update(mochi: Mochi, args) -> None:
    title = " ".join(args.title.split())
    solution = read_solution(args.solution)
    cards = mochi.cards(require_section(mochi, PROBLEMS)["id"])
    matches = [c for c in cards if title_of(c).casefold() == title.casefold()]
    if len(matches) != 1:
        raise DrillError(f"expected one problem named {title}, found {len(matches)}")
    card = matches[0]
    body = {"content": with_solution(front_of(card), solution)}
    mochi.request("POST", f"/cards/{card['id']}", body)
    print("updated", PROBLEMS, card["id"], title_of(card), sep="\t")


def cmd_theory(mochi: Mochi | None, args) -> None:
    question = " ".join(args.question.split())
    add_card(mochi, THEORY, question, f"# {question}\n\n---\n\n{args.answer}", args)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--key-file", default=os.environ.get("MOCHI_API_KEY_FILE", DEFAULT_KEY_FILE))
    sub = parser.add_subparsers(required=True)
    sub.add_parser("decks", help="list all decks").set_defaults(run=cmd_decks)
    sub.add_parser("init", help="create the decks").set_defaults(run=cmd_init)
    sub.add_parser("list", help="list cards").set_defaults(run=cmd_list)
    pick = sub.add_parser("random", help="show the front of one random problem")
    pick.add_argument("--tag", action="append", default=[], help="match any given tag")
    pick.set_defaults(run=cmd_random)
    problem = sub.add_parser("problem", help="add a problem to implement")
    problem.add_argument("title")
    problem.add_argument("--neetcode", metavar="URL")
    problem.add_argument("--leetcode", metavar="URL")
    problem.set_defaults(run=cmd_problem)
    update = sub.add_parser("update", help="replace the back of an existing problem")
    update.add_argument("title")
    update.set_defaults(run=cmd_update)
    for command in (problem, update):
        command.add_argument(
            "--solution",
            metavar="FILE",
            required=True,
            help="Brian's code, shown on the back (- reads stdin)",
        )
    theory = sub.add_parser("theory", help="add a theory question")
    theory.add_argument("question")
    theory.add_argument("answer", help="Markdown shown on the back")
    theory.set_defaults(run=cmd_theory)
    for command in (problem, theory):
        command.add_argument("--tag", action="append", default=[])
        command.add_argument("--dry-run", action="store_true", help="print the card only")
    args = parser.parse_args()
    try:
        dry_run = getattr(args, "dry_run", False)
        args.run(None if dry_run else Mochi(read_key(args.key_file)), args)
    except DrillError as err:
        print(f"error: {err}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
