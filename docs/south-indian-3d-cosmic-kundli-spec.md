# A Cosmic Promise — 3D Cosmic South Indian Kundli

## Product direction
A premium, futuristic cosmic experience built around the traditional South Indian fixed-sign horoscope grid. The visual language may be cinematic, but the sign positions, chart logic, labels, and planetary data must remain faithful and readable.

## Visual identity
- Base: midnight navy / near-black space.
- Accents: antique champagne gold, restrained cosmic purple and indigo.
- Typography: highly legible modern sans-serif for data; refined display face for titles.
- Avoid clutter, excessive glow, tiny labels, and decorative effects that obscure chart information.
- Maintain strong contrast and accessible text sizes on mobile.

## Chart structure
Use the traditional South Indian fixed-sign 4×4 square arrangement with the centre reserved for chart title, native details, selected-chart metadata, or a compact summary. Signs remain in their traditional fixed positions; do not rotate or rearrange the Rashi grid based on the Ascendant.

Traditional sign sequence around the perimeter:
- Top row: Pisces, Aries, Taurus, Gemini
- Right side downward: Cancer, Leo
- Bottom row right-to-left: Virgo, Libra, Scorpio, Sagittarius
- Left side upward: Capricorn, Aquarius
The exact cell mapping must be verified against a canonical South Indian chart reference before implementation.

The Ascendant should be marked clearly in the Libra cell for the supplied reference chart, while planets are positioned by their actual Rashi. House numbers are derived from the Ascendant and displayed separately from fixed sign labels.

## Planet visual language
Use planet-specific colours as secondary identifiers; colour must never be the only way to identify a planet.
- Sun: warm solar orange, subtle corona.
- Moon: pearl-white lunar surface / crescent option.
- Mars: ruby red, rocky surface.
- Mercury: emerald green mineral surface.
- Jupiter: golden ochre with atmospheric bands.
- Venus: pale ivory / soft rose cloud surface.
- Saturn: deep indigo sphere with visible tilted rings.
- Rahu: smoky violet eclipse-like sphere.
- Ketu: copper-brown sphere with a restrained halo.
Use small, crisp planet labels alongside the models.

## 3D interaction
- Touch drag: rotate the decorative cosmic scene only; never rotate the underlying fixed-sign chart data.
- Pinch: zoom the decorative scene; provide reset and fit-to-chart controls.
- Tap planet: open a detail panel with sign, degree, house, Nakshatra, Pada, retrograde status and available dignity data.
- Tap aspect line: show aspecting planet, target planet/house, aspect type and rule convention.
- Provide a toggle to show/hide aspect lines and labels.
- Provide an accessible list/table alternative to all spatial interactions.
- Respect reduced-motion settings; disable auto-rotation by default on mobile.

## Modes
### Beginner
- Plain-language summaries.
- Clear sign, house and planet labels.
- Short explanations of aspects and Nakshatras.
### Professional
- Exact longitude, sign degree, Nakshatra/Pada, house, retrograde, dignity, lordship, aspect rules and calculation metadata where available.
- Display the selected tradition/convention for each rule.

## Chart navigation
Initial release tabs:
- D1 / Rashi
- D9 / Navamsa
- Aspects
- Planet details
Later candidates: Dasha timeline, Shadbala, divisional charts and transit overlays, only when supported by validated calculation data.

## Technical truthfulness
A CSS/SVG prototype can simulate depth, lighting and rotation but is not a true 3D planetary scene. Genuine 3D models require a 3D rendering library and performance testing on mobile. Keep calculation data independent of presentation so validated engine output can be connected later without rewriting the visual layer.

## Data integrity
- Never invent or infer missing planetary values.
- Mark unavailable values explicitly.
- Display ayanamsa, house system, engine version and calculation timestamp.
- Do not present an unvalidated calculation as certified or accurate.
- Keep sample/reference chart data separate from production user data.

## Mobile-first acceptance criteria
- Fits common iPhone widths without horizontal scrolling.
- Chart labels remain legible at default zoom.
- Planet details are available without precise drag gestures.
- Touch targets are comfortable.
- Reduced-motion and non-3D alternatives remain fully usable.
