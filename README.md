# kmch-screening-engine

<!-- kmch-stack:start -->
> Part of the **KMCH stack**. How the repos fit together: [stack overview](https://github.com/Panoppar/kmch-bi/blob/main/docs/stack.md). Related repos are listed at the end of this page.
<!-- kmch-stack:end -->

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

This is **not published to npm**, and this repo is **private**, so the two
consumers don't install it over the network at all right now — they use a
sibling-checkout `file:` dependency:

```json
"dependencies": {
  "kmch-screening-engine": "file:../kmch-screening-engine"
}
```

This only works when all three repos are checked out as siblings on the
same machine (exactly what the Docker builds and local dev assume — see
each consumer's Dockerfile/docker-compose.yml for how the sibling folder is
passed into the build). It is a deliberate stand-in, not the end state:
once this needs to build somewhere that doesn't have the engine repo
checked out next to it (a real CI runner, a teammate's machine without all
three repos), switch to a real package feed — either make this repo
public and depend on `github:Panoppar/kmch-screening-engine#<tag>`, or
publish it to GitHub Packages/a private npm registry and have `npm install`
authenticate normally. Either way, pin a tag/commit, not a moving branch,
once this stabilizes — a push here should never silently change another
repo's scoring.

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

## Branches: main is production, dev is for development

- `main` is deployment-ready: the published build (`dist/`, never committed)
  holds only the engine, rules and types. Sample patients used by the tests
  live in `tests/fixtures/`, outside the build. CI runs the tests and the
  build, and fails if dev-only code reaches `main` or its build.
- `dev` is `main` plus development-only material (see `dev/README.md` there).
- Work goes to `main` (feature branch → pull request); `main` is merged into
  `dev`, never the other way.

<!-- kmch-stack-repos:start -->
## Related repositories

Part of the KMCH stack; see the [stack overview](https://github.com/Panoppar/kmch-bi/blob/main/docs/stack.md) for how they fit together, ports and the order to start them in.

| Repo | What |
|---|---|
| [kmch-screening-frontend](https://github.com/Panoppar/kmch-screening-frontend) | Patient screening app (LINE LIFF) and satisfaction survey |
| [kmch-screening-backend](https://github.com/Panoppar/kmch-screening-backend) | Screening API |
| [kmch-screening-db](https://github.com/Panoppar/kmch-screening-db) | Screening database migrations (golang-migrate) |
| [kmch-screening-engine](https://github.com/Panoppar/kmch-screening-engine) (this repo) | Shared scoring engine and types for the app and the API |
| [csvdyn](https://github.com/Panoppar/csvdyn) | Desktop app that de-identifies hospital CSV exports on the staff PC |
| [kmch-admin](https://github.com/Panoppar/kmch-admin) | Staff upload page: lands csvdyn output in the warehouse |
| [kmch-bi](https://github.com/Panoppar/kmch-bi) | Data warehouse (bronze/silver/gold), pipeline and Metabase dashboards |
| [ML](https://github.com/Panoppar/ML) | Area clustering and priority models on the warehouse |
<!-- kmch-stack-repos:end -->
