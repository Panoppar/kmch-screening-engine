# kmch-screening-engine

The KMCH proactive health screening scoring engine, rule data and shared
types — the one place the scoring logic lives, instead of being copied
between the patient frontend and the Screening API backend.

Consumers:
- **kmch-screening-frontend** — scores a draft locally so the patient sees
  their care plan immediately, before it's submitted.
- **kmch-screening-backend** — the source of truth: scores every submitted
  screening and stores the result.

Both must stay on the same version of this package, or they can disagree on
a patient's care plan.

## What's in here

```
src/
  engine/          scoreScreening() — the single entry point
  utils/           rule logic: carePlanEngine, carePlanDisplay, eligibility, …
  data/            rule tables, service catalog, package definitions
  types/           ScreeningFormData, CarePlan, Pathway, …
  api/caseConvert  toCamel/toSnake (wire format <-> internal)
  engineConfig.ts  runtime flags the engine needs but can't read itself (see below)
tests/             36 reference cases (tests/__snapshots__) — the contract:
                   any rule change must still produce the same output for
                   these, or the snapshot update IS the change under review
```

This has no React and no Node-only APIs (no `fs`, no `express`), so it runs
in both a browser (Vite) and Node bundle. The one exception is prices:
`engineConfig.showPrices` is a plain mutable flag the package exports,
because the engine itself can't read `import.meta.env` (browser) or
`process.env` (Node) — each consuming app sets it once at startup from its
own config:

```ts
import { engineConfig } from 'kmch-screening-engine';
engineConfig.showPrices = config.showPrices; // from the app's own config
```

## Using it from another repo

This is **not published to npm** — it's installed straight from this GitHub
repo, which is why it's public (no build-time auth needed). In a consumer's
`package.json`:

```json
"dependencies": {
  "kmch-screening-engine": "github:Panoppar/kmch-screening-engine#main"
}
```

`npm install` runs this package's `prepare` script (`tsc -b`) automatically,
so the consumer always gets a built `dist/` matching the exact commit it
pinned — pin a commit SHA instead of `#main` once this stabilizes, so a
push here can't silently change another repo's scoring.

### Imports

```ts
// main entry: the score function, engine-level types, engineConfig
import { scoreScreening, engineConfig, type ScreeningFormData } from 'kmch-screening-engine';

// wire-format conversion
import { toCamel, toSnake } from 'kmch-screening-engine/caseConvert';

// anything else frontend needs directly (data tables, individual utils)
import { getCarePackage } from 'kmch-screening-engine/data/carePackages';
import { buildPatientSummary } from 'kmch-screening-engine/utils/patientSummary';
```

## Versioning

No real release process yet — this is a PoC. Before this goes near real
patient data:
1. Tag releases (`v0.1.0`, …) and have consumers pin a tag or commit SHA,
   not a moving branch.
2. Treat `tests/engine.test.ts`'s snapshots as the compatibility contract:
   a PR that changes them is a rules change, reviewed as one, in both
   consumers' context — not a refactor.

## Developing

```bash
npm install
npm test     # 36 reference cases must stay green
npm run build
```
