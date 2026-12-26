# Private reference-comparison workflow

## Purpose and status

This workflow separates public, non-identifying engine-reference fixtures from a person's private birth-chart comparison. It is a validation aid, not a customer-release approval. A PASS from the local runner is limited to the supplied reference fields and implemented invariants; it does not establish the correctness of every astrological convention or interpretation.

## Keep two data classes separate

### A. Public or synthetic reference fixtures

These may be version-controlled only when they contain non-personal test epochs or synthetic values and their source permits redistribution. Each fixture should record:

- a neutral case identifier (for example, `public-epoch-2000-01-01T12Z`);
- source provider, dataset/model version, source URL and retrieval timestamp;
- frame, centre, correction mode, time scale and relevant convention (including ayanamsa and mean/true node where applicable);
- reference values and units;
- the exact source-response SHA-256, where a raw response is retained lawfully.

Do not include a real person's name, birth date/time, birth coordinates, contact details, customer identifier, or their derived chart. Do not put private chart outputs into GitHub issues, Actions logs, artifacts, pull requests, or public fixtures.

### B. Private personal comparison input and report

Keep the input JSON and generated report on the user's own device, outside the repository. The local runner now defaults to:

- `~/.acosmic-promise/private-kundli-input.json`
- `~/.acosmic-promise/private-kundli-report.json`

The runner refuses input or output paths that resolve lexically inside the repository. This is a guardrail, not a complete data-loss-prevention system: it does not inspect symlink targets, backups, cloud-sync folders, shell history, or files copied elsewhere. The user's device and storage provider still determine the privacy boundary.

On a local machine with the project dependencies installed, run:

```sh
node tools/private-kundli-check.mjs
```

Optional explicit paths are accepted only when both are outside the repository:

```sh
node tools/private-kundli-check.mjs /absolute/private/path/input.json /absolute/private/path/report.json
```

The report is written with restrictive mode `0600` where the operating system supports POSIX permissions. Review the report locally; do not upload it to the repository or paste it into public issues.

## Input structure

The private runner expects a JSON object with `birthInput`, `options`, and `reference`. The input includes personal birth details and is therefore private. The reference section should contain only values from a properly sourced independent reference chart for that same case. Do not create a sample containing real birth details merely to test the schema.

The required evidence provenance for an actual comparison must identify the reference provider, software/model version, settings, time conventions and source record. If the source's licensing does not permit retaining or redistributing raw responses, retain only permitted metadata and a digest calculated locally.

## Safe reporting

Share only a manually reviewed, redacted summary containing:
- overall status (PASS / REVIEW / FAIL);
- counts of checks by status;
- categories of unresolved method questions;
- tool and reference versions.

Do not share exact birth inputs, coordinates, timestamps, planetary longitudes, dasha dates, or a stable fingerprint that could be linked back to the person. Even a hash can be identifying when the input space is small or known.

## Limitations and release gate

- A schema/provenance check cannot prove that a source is authentic or that its values are correct.
- An independent ephemeris comparison is meaningful only when frame, centre, time scale, corrections, ayanamsa and node convention match.
- No actual independent reference dataset is bundled here.
- A local comparison does not replace astrologer review of rule definitions and the complete rendered PDF.
- Customer publication remains blocked pending the readiness register, independent reference evidence, human astrologer approval and separate owner release approval.
