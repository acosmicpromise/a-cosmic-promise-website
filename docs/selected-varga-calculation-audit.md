# Selected divisional-chart calculation audit

This validation slice implements only a selected set of Parashari varga sign-assignment rules. The rules are taken from the cited BPHS Chapter 6 descriptions and must be tied to a specific edition and interpretation before customer-facing publication.

| Varga | Segment size | Sign assignment rule |
|---|---:|---|
| D3 Drekkana | 10° | natal sign, fifth sign, ninth sign |
| D7 Saptamsa | 30°/7 | odd signs from natal sign; even signs from seventh |
| D10 Dasamsa | 3° | odd signs from natal sign; even signs from ninth |
| D12 Dvadasamsa | 2°30′ | count from natal sign |

The website validation branch contains `tools/varga-reference-evidence.cjs` and its tests. The evidence validator requires source-backed reference sign, engine sign, longitude, division, source record and calculation ID. Unsupported divisions such as D30 are rejected rather than approximated.

## Limits

- These are sign-assignment tests only; they do not validate upstream planetary longitudes or ayanamsa.
- D30 uses unequal segments and is deliberately excluded from this simple equal-part helper.
- Other vargas (D16, D20, D24, D27, D40, D45, D60 and others) require their own separately specified rules and fixtures.
- No independent chart fixture dataset is committed yet; empty fixture lists remain REVIEW.

## Textual reference basis

BPHS Chapter 6 presents the divisional rules, including D3 (verses 6.7–8), D7 (6.10–11), D9 (6.12), D10 (6.13–14) and D12 (6.15). See:
- https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-6
- https://jatakaveda.com/library/teachers/parashara/the-sixteen-divisions/
