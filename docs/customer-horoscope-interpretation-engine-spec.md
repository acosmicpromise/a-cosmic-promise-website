# Customer Horoscope Interpretation Engine — v1 specification

## Goal
Generate a readable, evidence-traceable Jyotisha report. Every interpretive sentence must point to chart facts and a named rule profile. A beautiful PDF is not evidence of a correct chart.

## Required report sequence
1. Birth-data and calculation profile: civil date, local time, place coordinates, IANA timezone, ayanamsa, house system, node mode, engine/version, calculation timestamp.
2. D1 South Indian fixed-sign chart with one brand mark only in the centre; houses numbered from the Ascendant.
3. Planet-by-planet table: sign, exact longitude, house, nakshatra/pada, D9 sign, retrograde status, sign lord, dignity (only where rule table is configured), combustion (only where orb rules are configured).
4. House-by-house reading: house sign, house lord, lord placement, occupants, graha drishti received, and evidence-backed themes.
5. Graha drishti: each classical planet's targets and the planets/houses receiving its aspect, with the selected Parashari rule profile named.
6. Yoga and dosha register: present / absent / not assessed, rule reference, contributing placements, cancellation conditions, and caveats.
7. Strength section: Shadbala values with units and source method; no invented scores. Dignity and Shadbala are distinct measures.
8. Dasha section: birth balance, Mahadasha/Antardasha timeline, as-of timestamp, source calculation.
9. Integrated synthesis: career, finances, relationships, education, health, family, spiritual interests. Each paragraph includes chart evidence and distinguishes potential from certainty.
10. Summary, practical reflection, glossary, methodology and limitations.
11. Astrologer signature block: T R BALAJI — Founder & Astrologer. Signature image only if explicitly supplied/approved.

## Rule profiles and conventions
- Default D1 house mapping: whole-sign houses, explicitly disclosed.
- Default classical Parashari aspects: Sun, Moon, Mercury, Venus 7th; Mars 4th/7th/8th; Jupiter 5th/7th/9th; Saturn 3rd/7th/10th.
- Rahu/Ketu aspects excluded by default; selectable profile may be added only with explicit tradition label.
- Nodes: engine's mean-node mode marks Rahu and Ketu retrograde. Do not infer motion labels from a generic UI default.
- D9 is calculated from longitude subdivisions; D9 house placement requires a D9 ascendant and D9 sign mapping.
- Dignity, combustion, planetary friendship, yogas, cancellations and special node rules must each have a versioned source table. If a rule is not configured, show "Not assessed", not a guessed value.
- Maandi/Gulika is not in the current engine result; never fabricate it.

## Evidence model
Each claim should carry: claim id, rule-profile id/version, relevant planet(s), house(s), longitude-derived inputs, rule condition, result, and plain-language explanation.
No paragraph should be generated from a planet name alone. Example evidence: "Saturn occupies house 4 in Capricorn; under whole-sign mapping this is house 4; Saturn's configured 10th aspect reaches house 1."
Contradictory indications must be shown together rather than silently discarded.

## Language and safety
- Use "may indicate", "can be associated with", and "traditionally interpreted as"; avoid guaranteed predictions.
- No medical diagnosis, legal conclusion, investment recommendation, or fatalistic statements.
- Health section must be reflective and non-diagnostic.
- Never claim a dosha causes infertility, death, divorce, illness or financial ruin.
- No fear-based gemstone/remedy sales language.

## Release gates
- Chart calculation passes private reference comparison.
- Input completeness and timezone validation pass.
- House/aspect derivations pass unit tests.
- Unsupported fields clearly say "Not assessed".
- All displayed claims have evidence references.
- PDF is rendered and reviewed on mobile and desktop.
- Human astrologer approves content and convention profile.
- Production deployment requires separate explicit owner approval.

## Status
Specification only. It does not claim the interpretation engine or production PDF generator is complete.

## Planet-colour chart convention
Planet names and their small marker/dot in all D1/D9 charts, planet lists and aspect legends use a consistent planet-specific palette. Keep labels readable against dark or light backgrounds; do not colour entire house cells. Selected planets use a brighter outline but retain their identity colour.
- Sun: orange #F0783F
- Moon: pearl white #E9E9F5
- Mars: red #E0443E
- Mercury: emerald green #49AD70
- Jupiter: golden yellow #E5BD50
- Venus: pale rose #E6C8DF
- Saturn: indigo #8396CA
- Rahu: smoky violet #9A82B8
- Ketu: copper #BD875C


## Document-wide watermark and brand-authenticity convention
- Every page of every customer-facing PDF/report carries a subtle, consistent "A COSMIC PROMISE" watermark, including chart pages, tables, appendices and continuation pages.
- Use the approved brand mark or wordmark only; do not invent a seal, certification badge, accreditation, registration number or claim of official verification.
- Default placement: a pale, low-opacity diagonal wordmark behind page content, repeated consistently without reducing legibility. Keep text, chart labels, tables, footnotes and signatures readable and unobscured.
- Add a restrained footer on every page: "A Cosmic Promise • Where the Stars Meet Your Destiny • acosmicpromise.com". Include page number and report identifier where available.
- The watermark is a brand-identification and attribution feature, not proof that astronomical calculations or astrological interpretations have been independently certified.
- Keep the watermark on all pages in print and digital exports; verify it in rendered page-by-page PDF previews, including long tables and page-break continuations.
- Do not add the founder's signature to every page. The signature block remains at the approved report ending and only appears when the report passes release gates.


## Combustion convention and evidence requirements
- Combustion must be calculated from the shortest angular separation between the planet's sidereal longitude and the Sun's sidereal longitude.
- Never apply one generic threshold to all planets. Each configured planet requires an explicit threshold, source citation, convention name/version and effective range.
- Where a selected tradition distinguishes direct and retrograde Mercury/Venus (or any other body), the profile must specify separate thresholds. Do not infer missing thresholds.
- If no approved threshold exists, display "Not assessed" rather than guessing.
- Record the exact separation, selected threshold, motion state, rule ID and result in the report.
- Combustion is not itself a complete strength score; do not infer cancellation, severity or prediction without separate documented rules.


## D1/D9 structured evidence requirements
- D1 and D9 must be calculated and presented as distinct charts, each with its own Ascendant, whole-sign house map, house lords, occupants and configured aspect network.
- D9 planetary signs must be derived from the underlying sidereal longitudes using the documented Navamsa subdivision method; never accept manually typed D9 signs as calculation truth.
- D9 house placement must use the independently derived D9 Ascendant, not the D1 Ascendant.
- Report D1 and D9 facts separately before any integrated interpretation. Do not infer marriage outcomes or other life events from D9 placements alone.
- Every D9 statement must cite its D9 rule profile and source placements, just as D1 statements cite their own evidence.
- Moolatrikona ranges require a named profile with exact degree boundaries and endpoint policy. Without it, display "Not assessed".
- A combined planetary condition dossier must keep dignity, combustion, Moolatrikona, friendship, retrograde state and avasthas as separate fields. It must not create an unvalidated composite score or equate these fields with Shadbala.


## Shadbala calculation and reporting requirements
- Report all six components separately: Sthana Bala, Dig Bala, Kala Bala, Cheshta Bala, Naisargika Bala and Drik Bala.
- Each component must record the exact method profile, unit, input evidence, calculation method and source.
- A Shadbala total may be displayed only when all six components are calculated by validated modules under the same compatible method profile and unit.
- Missing components must be shown as "Not assessed"; do not estimate, interpolate or substitute dignity labels.
- Never equate sign dignity, combustion, friendship or retrogression directly with Shadbala.
- Any minimum required Bala or interpretation threshold must be attributed to a named source and convention profile.


## Ashtakavarga reporting requirements
- Present Bhinnashtakavarga separately for Sun, Moon, Mars, Mercury, Jupiter, Venus and Saturn, with all twelve sign values.
- Present Sarvashtakavarga as the sum across the seven validated BAV rows, preserving sign order and totals.
- Each BAV contribution table must be generated by a separately validated, named and source-cited rule profile. Never infer bindus from chart placements by a shortcut.
- Validate row lengths, allowed bindu values, sign ordering and arithmetic consistency before display.
- Prastara Ashtakavarga, Trikona Shodhana and Ekadhipatya Shodhana are separate advanced calculations; do not imply they are included unless implemented and validated.
- Bindu totals alone do not establish guaranteed outcomes. Interpretation requires separately cited traditional rules and contextual chart evidence.


## Report coverage gate
- Every requested report section must be present with an explicit state: ASSESSED, NOT_ASSESSED or NOT_APPLICABLE.
- Each section must carry traceable evidence references; a section heading or narrative paragraph alone is not evidence.
- Missing sections, invalid states or missing evidence references force REVIEW.
- NOT_ASSESSED and NOT_APPLICABLE sections must be visibly disclosed in the report; do not silently omit them.
- Passing coverage is only a completeness check. It does not prove astronomical accuracy, interpretive validity or PDF rendering quality.


## Dasha interpretation evidence requirements
- Dasha period dates and hierarchy must come from the separately validated Dasha calculator and pass chronology, containment and active-period integrity checks.
- Interpret each Mahadasha and Antardasha lord through traceable planetary profile, house ownership, placement, dignity/condition and aspect evidence.
- Keep formation evidence, interpretive rule, synthesis and prediction as distinct layers. No event prediction may be generated by the evidence assembler.
- Missing chart evidence forces REVIEW; unsupported combinations remain NOT_ASSESSED.
- Transit triggers, divisional-chart weighting, functional benefic/malefic classification and tradition-specific synthesis require explicit, versioned source profiles.
- Never describe a period as guaranteed to produce wealth, marriage, illness, loss or another event.


## Integrated interpretation evidence graph
- Preserve each upstream module's own status, evidence references, calculation profile and limitations.
- Missing evidence or any upstream REVIEW holds synthesis for review; upstream FAIL propagates FAIL.
- D1 and D9 evidence must remain distinguishable; do not flatten divisional placements into a single chart.
- Contradictory or tradition-dependent indications must be presented as competing interpretations with source profiles, not silently reconciled.
- The evidence graph does not itself authorize narrative or event prediction. Each interpretive claim needs a separately versioned rule, cited evidence and review status.


## Long-form customer report structure
- Plan a detailed report with separate chapters for the birth chart, twelve houses, grahas, D9, yogas, doshas, Dasha, Shadbala, Ashtakavarga and major life areas.
- Each chapter declares its required evidence modules. Missing or held modules mark the chapter REVIEW.
- Chapter planning is not narrative generation and does not certify astrology.
- Watermark and brand footer are required on every rendered page, including appendices and continuation pages.
- Founder signature remains withheld until the complete report release gate passes, including independent reference checks and final PDF rendering review.


## PDF rendering preflight requirements
- Inspect every rendered page, not only the first and last.
- Confirm sequential page numbers, visible A COSMIC PROMISE watermark and brand footer on every page.
- Check text and table clipping, watermark collisions, embedded fonts and visual layout on every page.
- Missing inspection evidence is REVIEW, never an assumed PASS.
- Founder signature is prohibited unless the complete report release gate is PASS.
- The preflight validator consumes renderer inspection metadata; it is not itself a PDF renderer or pixel-level inspection tool.


## Print-ready report presentation implementation
- The dependency-free HTML renderer produces an A4 print stylesheet, cover page, chapter breaks, repeating brand watermark, running header and footer, metadata, tables and assessment disclosures.
- Customer-supplied and generated text must be HTML-escaped before rendering.
- Founder signature text is included only when releaseGateStatus is PASS and an explicit signature value is supplied; otherwise the report displays a withheld notice.
- The South Indian chart component uses the fixed-sign perimeter, one central brand mark and the established graha colour palette. It renders only placements supplied by validated chart data.
- HTML output is a print-ready intermediate artifact. Actual PDF creation, visual inspection and page-by-page preflight must be performed in a real browser/rendering environment before release.


## Customer report assembly pipeline
- Assemble only chapters from the report plan and content supplied for those chapters.
- Include only claims with APPROVED status, explicit approval status and traceable evidence references.
- Insert South Indian chart HTML only from validated placement data; do not infer or recalculate placements in the renderer.
- HTML is an intermediate print artifact, not a PDF. Keep PDF generation, page inspection and final release as distinct steps.
- Report status remains REVIEW when the plan is not ready or unapproved claims are present.


## Automated PDF rendering fixture
- CI uses headless Chromium to print an explicitly illustrative, non-customer report fixture to A4 PDF.
- The harness verifies PDF file signature, title and page count, and uploads the PDF plus a first-page preview as CI artifacts.
- This proves that the rendering path can produce a PDF in CI; it does not certify every page visually or verify astrology.
- A real customer report remains blocked until its own source evidence, claim approvals, independent calculation checks and page-by-page visual review pass.


## Provenance and life-area synthesis implementation notes
- The private birth-data-and-method evidence module checks structural completeness of the local birth-input record, IANA timezone, coordinates, ayanamsa, fixed evaluation timestamp and engine metadata. Its PASS state confirms provenance completeness only; it is not an independent astronomical comparison or geocoding certificate.
- The life-area synthesis assembler groups only claims with APPROVED status, APPROVED review status, a source-backed rule profile and traceable evidence references. Career, wealth, relationships, health, education and home each have declared minimum evidence modules.
- A life area remains NOT_ASSESSED until its approved claims collectively cover every required module. The assembler does not create narrative prose or event predictions. Missing evidence remains REVIEW.


## Functional benefic/malefic classification gate
- Derive each classical graha's whole-sign house ownership from the D1 Ascendant and the configured sign-lord table.
- Functional benefic/malefic, mixed, neutral and yogakaraka labels require an explicit ascendant-specific, versioned, source-backed profile.
- The profile must state how it handles kendradhipati, trikona, dusthana, maraka and mixed lordships; no universal shortcut is assumed.
- If the profile is absent or does not cover a graha, show "Not assessed". Nodes remain not assessed unless a separate named convention is configured.
- Functional nature is not a strength score and does not by itself generate a life-event prediction. Placement, dignity, aspects, divisional evidence and Dasha context remain separate.


## Contradiction register
- Contradictions are detected only when reviewed claim records explicitly share a topic and conflict key and declare opposing positions (SUPPORTS / CHALLENGES).
- The engine must not infer polarity from prose or silently choose the more favourable indication.
- Each detected conflict is surfaced as UNRESOLVED with supporting and challenging claim IDs and evidence references. Resolution remains NOT_PERFORMED until a separately reviewed synthesis rule and human approval are supplied.
- Claims without approved status, review approval, rule profile or evidence references are held and cannot create a contradiction finding.
