# Market dashboard

Use Python 3.10+, Tectonic and Poppler (pdfinfo, pdftotext, pdftoppm).
The first compilation may download TeX packages. Run from the skill directory.
Keep working files outside the repository.

1. Prepare one fresh UTF-8 JSON snapshot using
   [the historical example](../examples/2026-12-17.json) for field names and
   lengths. Fill it with the same sourced observations used in chat.
2. Compile and render every page for inspection.

   ~~~sh
   python3 scripts/render.py "$snapshot"
   pdftoppm -scale-to 1350 -png "$pdf" "$workdir/page"
   ~~~

   Use the path printed by the renderer for the PDF. The default destination
   is ~/Documents/Market Recaps/YYYY-MM-DD-market-recap.pdf. Repeat builds
   add a numeric suffix. Pass --output DIRECTORY to override the folder.
3. Check the page images for overlaps, missing glyphs, clipped bars and
   broken lines. Compare the cover, scorecard, sources and verdict against
   chat. Open the PDF link list with pdfinfo -url and check coverage.
   Shorten copy and rebuild if necessary. Keep every indicator. If a tool
   is missing or compilation cannot be completed, deliver the full chat
   recap and name the failure. Never link a stale or unverified PDF.

## Writing the six pages

Use plain single-line strings. The renderer escapes LaTeX. Use HTTPS links
in every page's sources map, keyed by short readable labels. Mark secondary
sources in the label. Cite every figure on its page or beside its series.
Use "Not found" for unavailable numbers. Use signed percentage strings like
"-0.3%" and "+2.2%" for changes, "3.8%" for levels. Charts compare absolute
magnitudes and retain signed labels.

1. **Dashboard.** Use an ISO date and "CLOSE" or "AS OF 11:45 A.M. ET" in
   session. Give the main catalyst in the headline. Order indices by return.
   Each row contains name, level, points and return. Keep the benchmark
   names from the example. Include up to four indices and three featured
   stocks with company/ticker, return and catalyst. Include both directions
   when available. Explain the Treasury move and economic context.
2. **Inflation.** For each measure supply period, annual rate, prior monthly
   rate, current monthly rate and monthly consensus. Explain revisions,
   annual expectations, underlying drivers, the PCE target gap and release
   timing. Distinguish overlapping categories and different reference months.
3. **Fed.** Explain the decision using information available on the vote date.
   Include dissents, reserve interest, dated FedWatch odds and the next meeting.
   Each projection is a horizon, period label and median. Distinguish
   conditional medians from futures pricing and Treasury yields.
4. **Labor and growth.** Compare surveys, claims trends and output. Give
   previous and latest quarterly annualized real growth in gdpQuarters.
   Name the GDP estimate vintage and periods in the analysis.
5. **Risk and verdict.** Explain conflicting evidence, every triggered
   indicator and the softest spot. Use all catalog IDs in the example.
   Each row contains label, reading, period, short threshold, status and URL.
   Use Clear, Mixed (weakness short of the test), Triggered or Unknown
   (Not found). Use the publisher's data page even for a missing observation.
   The renderer calculates the counts and verdict. If missing observations
   could decide the verdict, retry primary sources. Disclose residual
   uncertainty in both formats instead of counting missing evidence as clear.
6. **Calendar.** List upcoming events chronologically with date, ET time,
   title, what the release could clarify and official schedule URL. Include
   PCE, GDP, jobs, CPI and FOMC. End with data limitations and conflicts.

Run the regression checks from this directory with
~~~sh
python3 -B -m unittest discover -s scripts
~~~
