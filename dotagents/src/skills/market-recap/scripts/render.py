"""Build the six-page market dashboard from one research snapshot."""

import argparse
from collections import Counter
from datetime import date
from decimal import Decimal
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SERIES = (
    "W875RX1 PAYEMS CE16OV PCEC96 CMRMTSPL INDPRO A191RL1Q225SBEA "
    "A261RL1Q225SBEA UNRATE SAHMREALTIME ICSA CCSA T10Y3M T10Y2Y "
    "manufacturing services LEI RRSFS UMCSENT TCU SOS BAMLH0A0HYM2 VIXCLS USREC"
).split()
CORE = {"SAHMREALTIME", "PAYEMS", "W875RX1", "PCEC96", "INDPRO", "A191RL1Q225SBEA"}
SECTIONS = ("market", "inflation", "fed", "labor", "risk", "calendar")
COLORS = {"Clear": "gain", "Mixed": "watch", "Triggered": "loss", "Unknown": "soft"}
MISSING = "Not found"
ESCAPES = str.maketrans({
    **{c: "\\" + c for c in "#$%&_{}"},
    "\\": r"\textbackslash{}", "~": r"\textasciitilde{}", "^": r"\textasciicircum{}",
    "−": "-", "≥": r"\(\geq\)", "≤": r"\(\leq\)",
})


def tex(value):
    if not isinstance(value, str) or not value.strip() or not value.isprintable():
        raise ValueError(f"Expected nonempty single-line text, got {value!r}")
    return value.translate(ESCAPES)


def macro(name, *args):
    return "\\" + name + "".join("{" + x + "}" for x in args)


def link(label, url):
    if not re.fullmatch(r"https://[A-Za-z0-9./:?&=_~%+#,-]+", url) or not urlsplit(url).hostname:
        raise ValueError(f"Invalid HTTPS citation for {label}")
    return macro("href", tex(url), tex(label))


def percent(value):
    if value == MISSING:
        return None
    if not re.fullmatch(r"[+-]?\d+(\.\d+)?%", value):
        raise ValueError(f"Expected a percentage or '{MISSING}', got {value}")
    return Decimal(value[:-1])


def direction(value):
    number = percent(value)
    if not number:
        return "soft"
    return "gain" if number > 0 else "loss"


def chart(rows, kind):
    columns = 4 if kind == "market" else 3
    if not rows or any(len(row) != columns for row in rows):
        raise ValueError(f"Expected {columns} columns for {kind}")
    numbers = [abs(percent(row[-1]) or 0) for row in rows]
    scale = max(5, int(max(numbers)) + 1)
    bars = []
    for row, number in zip(rows, numbers):
        *labels, value = row
        if kind == "market":
            color = direction(value)
        elif kind == "inflation":
            color = "watch" if labels[0].startswith("Core") else "ink"
        else:
            color = "ink"
        width = Decimal(".30" if kind == "market" else ".48")
        bars.append(macro("quoteRow" if kind == "market" else "rateRow",
                          *map(tex, labels), color, f"{width * number / scale:.5f}", tex(value)))
    return tex(f"{scale}%"), "\n".join(bars)


def assessment(data):
    indicators = data["indicators"]
    if set(indicators) != set(SERIES):
        raise ValueError("Supply exactly the 24 catalog IDs")
    counts = Counter()
    rows = []
    for key in SERIES:
        label, reading, period, threshold, state, url = indicators[key]
        if state not in COLORS or (reading == MISSING) != (state == "Unknown"):
            raise ValueError(f"Check {key} reading and status")
        counts[state] += 1
        rows.append(macro("signalRow", link(label, url), tex(reading), tex(period),
                          tex(threshold), macro("textcolor", COLORS[state], state)))

    core = Counter(indicators[k][4] for k in CORE)
    official = indicators["USREC"][4]
    quarters = data["gdpQuarters"]
    if len(quarters) != 2 or quarters[-1] != indicators["A191RL1Q225SBEA"][1]:
        raise ValueError("Provide previous and latest GDP growth matching the checklist")
    growth = [percent(value) for value in quarters]
    if official not in {"Clear", "Triggered", "Unknown"}:
        raise ValueError("The NBER declaration cannot be mixed")
    if official == "Triggered" or all(v is not None and v < 0 for v in growth) or core["Triggered"] >= 4:
        decision, color = "Yes", "loss"
    elif (official == "Unknown" or core["Triggered"] + core["Unknown"] >= 4
          or all(v is None or v < 0 for v in growth)):
        decision, color = "Unclear", "watch"
    else:
        decision, color = "No", "gain"

    summary = " / ".join(f"{counts[k]} {k.lower()}" for k in COLORS if k != "Unknown" or counts[k])
    score = macro("trio", *(macro("metric", k.upper(), COLORS[k], str(counts[k]), label)
                           for k, label in zip(COLORS, ("No active warning", "Uneven readings", "Conditions met"))))
    if counts["Unknown"]:
        score += f"Missing readings: {counts['Unknown']}" + r"\par "
        summary = f"{counts['Triggered']} triggered / {counts['Unknown']} unknown"
    return dict(activity="\n".join(rows[:6]), employment="\n".join(rows[6:12]),
                leading="\n".join(rows[12:]), decision=decision, decisionColor=color,
                tally=summary, score=score)


def render(data):
    fields = assessment(data)
    day = date.fromisoformat(data["date"])
    if not re.fullmatch(r"CLOSE|AS OF (?:0?[1-9]|1[0-2]):[0-5]\d [AP]\.M\. ET", data["session"]):
        raise ValueError("Expected CLOSE or AS OF 11:45 A.M. ET")
    if day.isoformat() != data["date"]:
        raise ValueError("Use YYYY-MM-DD")
    fields["level"] = "CLOSE" if data["session"] == "CLOSE" else "LEVEL"
    fields["stamp"] = tex(day.strftime("%A  %d %b %Y").upper() + " / " + data["session"])
    for section in SECTIONS:
        values = data[section]
        sources = values["sources"]
        if not sources:
            raise ValueError(f"No citations for {section}")
        fields[section + "Sources"] = r"SOURCES\quad " + r"\quad ".join(
            link(name, url) for name, url in sources.items())
        for key, value in values.items():
            if key != "sources":
                fields[section + "." + key] = tex(value)

    quotes = data["indices"]
    names = {r[0] for r in quotes}
    if len(names) != len(quotes) or not {"S&P 500", "Nasdaq Composite", "Dow Jones"} <= names:
        raise ValueError("Missing benchmark")
    fields["marketScale"], fields["quotes"] = chart(quotes, "market")
    fields["stocks"] = "\n".join(
        macro("itemline", tex(company), macro("textcolor", direction(change), tex(change)), tex(reason))
        for company, change, reason in data["stocks"])
    prices = data["prices"]
    if set(prices) != {"PCE", "Core PCE", "CPI", "Core CPI"}:
        raise ValueError("Supply headline and core PCE and CPI")
    annual, monthly = [], []
    for name, (period, yoy, prior, current, expected) in prices.items():
        for value in (prior, current, expected):
            percent(value)
        annual.append((name, period, yoy))
        monthly.append(" & ".join(map(tex, (name, period, prior, current, expected))) + r"\\")
    fields["monthly"] = "\n".join(monthly)
    fields["inflationScale"], fields["inflationBars"] = chart(annual, "inflation")
    period, yoy = prices["PCE"][:2]
    fields.update(pce=tex(yoy), pcePeriod=tex(period),
                  pceColor="loss" if (percent(yoy) or 0) > 2 else "ink")
    fields["fedScale"], fields["projections"] = chart(data["projections"], "fed")

    events = []
    for day_label, time, title, detail, url in data["events"]:
        events.append(macro("eventRow", tex(day_label), tex(time), link(title, url), tex(detail)))
    if not events or not fields["stocks"]:
        raise ValueError("Supply events and featured stocks")
    fields["events"] = "\n".join(events)
    when, _, title, _, url = data["events"][0]
    fields["nextEvent"] = link(f"{when} / {title}", url)
    template = (ASSETS / "report.tex").read_text()
    return re.sub(r"@@([\w.]+)@@", lambda match: fields[match[1]], template)


def build(data, output):
    source = render(data)
    output.mkdir(parents=True, exist_ok=True)
    target = output / f"{data['date']}-market-recap.pdf"
    if target.exists():
        suffix = 2
        while (output / f"{target.stem}-{suffix}.pdf").exists():
            suffix += 1
        target = output / f"{target.stem}-{suffix}.pdf"
    with tempfile.TemporaryDirectory(dir=output) as temp:
        work = Path(temp)
        shutil.copy(ASSETS / "market-recap.sty", work)
        (work / "report.tex").write_text(source)
        subprocess.run(["tectonic", "--untrusted", "--keep-logs", "report.tex"], cwd=work, check=True)
        log = (work / "report.log").read_text(errors="replace")
        warnings = [line for line in log.splitlines() if "Overfull" in line or "Missing character" in line]
        if warnings:
            raise ValueError("\n".join(warnings))
        pdf = work / "report.pdf"
        pages = subprocess.check_output(["pdftotext", str(pdf), "-"], text=True).split("\f")
        if len(pages) != 7 or any(not page.strip() for page in pages[:6]):
            raise ValueError("Expected six populated pages. Shorten overflowing copy and rebuild.")
        links = subprocess.check_output(["pdfinfo", "-url", str(pdf)], text=True)
        expected = {row[-1] for row in data["indicators"].values()}
        expected.update(event[-1] for event in data["events"])
        for section in SECTIONS:
            expected.update(data[section]["sources"].values())
        missing = expected - set(links.split())
        if missing:
            raise ValueError(f"PDF citations failed verification: {sorted(missing)}")
        target.hardlink_to(pdf)
    return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("--output", type=Path, default=Path.home() / "Documents" / "Market Recaps")
    args = parser.parse_args()
    print(build(json.loads(args.snapshot.read_text()), args.output))
