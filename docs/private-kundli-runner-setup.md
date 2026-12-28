# Private Kundli Runner — Local Setup

This procedure is intended for a trusted local laptop. Do not run personal-chart validation in a public CI workflow.

## 1. Requirements
- Node.js 22 or later
- npm
- A local copy of this repository's `astro-engine-validation` branch

## 2. Install the engine locally
From the repository root:

```bash
mkdir -p .private-kundli
cd .private-kundli
npm init -y
npm install @tattvasphere/tattva-astro-core@1.0.0
cd ..
```

Copy `tools/private-kundli-check.mjs` into `.private-kundli/` and run it from that directory so Node resolves the locally installed package.

## 3. Prepare private input
Create `.private-kundli/private-kundli-input.json` locally. Do not commit it. It must include:
- `birthInput.dateOfBirth` as YYYY-MM-DD
- `birthInput.timeOfBirth` as local wall-clock HH:MM:SS
- `birthInput.latitude` and `birthInput.longitude`
- `birthInput.timezone` as an IANA timezone, e.g. Asia/Kolkata
- `options.ayanamsa` set to lahiri
- `options.asOf` set to an explicit ISO timestamp for time-dependent Dasha/transit output
- `reference` with absolute sidereal longitudes in degrees (0..360) for Lagna and each planet

Do not assume that a degree-within-sign value is an absolute longitude. Convert using:
signIndex × 30 + degreesWithinSign, where Mesha=0, Vrishabha=1, Mithuna=2, Karka=3, Simha=4, Kanya=5, Tula=6, Vrischika=7, Dhanu=8, Makara=9, Kumbha=10, Meena=11.

Example structure with intentionally blank values:

```json
{
  "birthInput": {
    "dateOfBirth": "",
    "timeOfBirth": "",
    "latitude": null,
    "longitude": null,
    "timezone": ""
  },
  "options": {
    "ayanamsa": "lahiri",
    "asOf": ""
  },
  "toleranceArcMinutes": 1,
  "reference": {
    "Lagna": { "longitude": null },
    "Sun": { "longitude": null },
    "Moon": { "longitude": null },
    "Mars": { "longitude": null },
    "Mercury": { "longitude": null },
    "Jupiter": { "longitude": null },
    "Venus": { "longitude": null },
    "Saturn": { "longitude": null },
    "Rahu": { "longitude": null },
    "Ketu": { "longitude": null }
  }
}
```

Replace blank/null values locally only. Never commit the completed file.

## 4. Run
From `.private-kundli/`:

```bash
node ./private-kundli-check.mjs ./private-kundli-input.json ./private-kundli-report.json
```

Keep the report local. The runner requires an explicit timezone-aware `options.asOf` timestamp so Dasha/transit output is reproducible. It checks the Mahadasha sequence, all nine Antardashas within each Mahadasha, and the current Antardasha's nine Pratyantardashas for continuity, containment and current-period consistency. Review mismatches and convention differences before treating any result as validated.

## 5. Clean up
Delete the private input and report when no longer needed. Do not upload them to GitHub, issue trackers, chat logs, or public artifacts.

## Important
The script's current numerical comparison checks longitude only where a numeric reference is supplied. Nakshatra and Pada comparisons are performed only where those reference labels are supplied. D1/D9, house system, Dasha and tradition-specific yoga/dosha interpretation still require explicit review. Maandi is not returned by the standard engine result and must be validated separately.
