import json
from pathlib import Path
import subprocess
import tempfile
import unittest

import render


class ReportTests(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((render.ROOT / "examples/2026-12-17.json").read_text())
        self.rows = self.data["indicators"]

    def verdict(self):
        return render.assessment(self.data)["decision"]

    def test_independent_recession_tests(self):
        self.assertEqual(self.verdict(), "No")
        self.rows["USREC"][4] = "Triggered"
        self.assertEqual(self.verdict(), "Yes")
        self.rows["USREC"][4] = "Clear"
        self.rows["A191RL1Q225SBEA"][1] = "-0.1%"
        self.data["gdpQuarters"] = ["+0.1%", "-0.1%"]
        self.assertEqual(self.verdict(), "No")
        self.data["gdpQuarters"][0] = "-0.2%"
        self.assertEqual(self.verdict(), "Yes")

    def test_majority_and_missing_data(self):
        for key in ("INDPRO", "PAYEMS", "PCEC96"):
            self.rows[key][4] = "Triggered"
        self.assertEqual(self.verdict(), "No")
        self.rows["W875RX1"][4] = "Triggered"
        self.assertEqual(self.verdict(), "Yes")
        self.rows["W875RX1"][1] = "Not found"
        self.rows["W875RX1"][4] = "Unknown"
        self.assertEqual(self.verdict(), "Unclear")
        self.assertIn("1 unknown", render.assessment(self.data)["tally"])

    def test_incomplete_or_unsafe_input(self):
        with self.assertRaises(ValueError):
            render.link("Source", r"https://example.org/}\input{bad}")
        self.assertEqual(render.tex(r"5% & $1 #_{}"), r"5\% \& \$1 \#\_\{\}")
        self.data["fed"]["sources"] = {}
        with self.assertRaises(ValueError):
            render.render(self.data)
        del self.rows["ICSA"]
        with self.assertRaises(ValueError):
            self.verdict()

    def test_negative_and_unavailable_returns(self):
        scale, bars = render.chart([["Index", "100", "-7", "-6.5%"],
                                    ["Other", "Not found", "Not found", "Not found"]], "market")
        self.assertEqual(scale, r"7\%")
        self.assertIn(r"{loss}{0.27857}{-6.5\%}", bars)
        self.assertIn("{soft}{0.00000}{Not found}", bars)

    def test_as_of_time(self):
        self.data["session"] = "AS OF 11:45 A.M. ET"
        source = render.render(self.data)
        self.assertIn("AS OF 11:45 A.M. ET", source)
        self.assertIn(r"\labeltext{LEVEL}", source)
        self.data["session"] = "Open"
        with self.assertRaises(ValueError):
            render.render(self.data)

    def test_real_dashboard(self):
        with tempfile.TemporaryDirectory() as tmp:
            previous = Path(tmp) / "2026-12-17-market-recap.pdf"
            previous.write_bytes(b"earlier report")
            pdf = render.build(self.data, Path(tmp))
            self.assertEqual(previous.read_bytes(), b"earlier report")
            pages = subprocess.check_output(["pdftotext", "-layout", str(pdf), "-"], text=True)
            self.assertEqual(pages.count("\f"), 6)
            self.assertIn("19 clear / 5 mixed / 0 triggered", pages)
            self.assertIn("7,196.60", pages)
            urls = subprocess.check_output(["pdfinfo", "-url", str(pdf)], text=True)
            for row in self.rows.values():
                self.assertIn(row[-1], urls)
            self.data["market"]["summary"] = "Excess copy. " * 500
            with self.assertRaises(ValueError):
                render.build(self.data, Path(tmp))
            self.assertEqual(len(list(Path(tmp).glob("*.pdf"))), 2)
