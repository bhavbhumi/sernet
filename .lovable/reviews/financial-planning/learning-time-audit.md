# Financial Planning learning-time correction

## Finding
The saved parent claimed Basic 8–11 hours, Advanced 10–13 hours and total 18–24 hours. All thirty lesson introductions separately claimed 30–60 minutes. Those amounts were allowances for reading and applied work, not timed learner evidence, and overstated what the current text alone supports.

## Actual text audit
All thirty saved draft bodies were inspected. The word-count query removes Markdown destination URLs and normalises whitespace and heading/table markers; it retains headings, captions, tables, examples and source prose. This is a transparent text-length proxy, not a measured comprehension rate.

| Path | Lessons | Approximate words | Reading at 150–200 words/minute | Displayed rounded estimate |
| --- | --- | --- | --- | --- |
| Basic | 15 | 17,158 | 85.79–114.39 min | 85–115 min |
| Advanced | 15 | 15,626 | 78.13–104.17 min | 80–105 min |
| Combined | 30 | 32,784 | 163.92–218.56 min | 165–220 min |

The 150–200 words/minute range is a declared editorial planning assumption, not a claim from research or learner trials. Rounded ranges are approximate. Applying worksheets, recalculating, collecting personal records, discussion and difficult chart interpretation take additional individual time. No measured duration exists for these activities, so the course now makes no fixed total study-hour claim.

## Correction
The parent states reading-only times and explicitly separates unmeasured practice. Each lesson opening now gives its own rounded-up text-based reading range and the same practice disclaimer. Existing auto-derived read_time fields remain unchanged. No content was expanded with filler, and there is no change to examples, charts, exercises, status or lesson addresses.

## Verification
All thirty old Allow ... minutes claims are gone; thirty replacement reading estimates are present; all thirty lessons remain Draft. Canonicalised body hash before and after the time-only replacements: 3d3bca6a58de2598c09e2fa4b75e86ab. Cover hash before and after: 2ec48ab477c86e1bb42578eb6777d54a. These confirm preservation of non-time teaching content and lesson artwork.

Python Playwright /tmp/browser/financial-time/check.py passed all thirty corrected lesson introductions and Draft badges. The corrected parent time was checked at 1280×1800 and 390×844 with no dialog overflow. Named specialist review, learner timing trials and separate publication approval remain outstanding. This correction supersedes earlier duration allowances in the Basic/Advanced completion notes, not their content or calculation verification.
