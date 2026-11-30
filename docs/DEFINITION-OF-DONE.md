# Definition of done: check results (2026-11-30)

Run: `docker run` the Playwright image v1.49.1 with `node tools/audit.js` (see `audit-report.txt`).

- axe (wcag2a, 2aa, 21a, 21aa, 22aa, best-practice): 0 violations, es and en, 390 and 1280 wide.
- No sideways scroll or overflow at 320, 390, 768; all buttons at least 44 px tall.
- Language toggle works, `lang` updates; page readable with JavaScript off.
- No external requests; strict CSP.
- Not machine-verified: a real screen reader, a native Spanish read (docs/NEEDS-NATIVE-READ.md), ADOT pages (403), Lighthouse not run.
