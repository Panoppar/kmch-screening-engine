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

It isn't published to npm. The two consumers install a **tagged version**
straight from GitHub (this repo is public):

```json
"dependencies": {
  "kmch-screening-engine": "github:Panoppar/kmch-screening-engine#v0.1.0"
}
```

npm clones the tag, installs the build tools and runs `prepare`
(`npm run build`), so the package contains `dist/` only. Docker builds and CI
need nothing else checked out. Always pin a tag, never a branch: a push here
must never silently change another repo's scoring.

To try an unreleased engine change in the backend or frontend locally,
`npm install ../kmch-screening-engine` there, and don't commit the
`package.json`/lockfile change; release a tag instead.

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

Releases are git tags `vMAJOR.MINOR.PATCH` on `main`, matching `version` in
`package.json` (CI fails a tag that doesn't match). The changes are listed
in `CHANGELOG.md`.

- **PATCH**: fixes that don't change any score, risk level or package.
- **MINOR**: new fields or exports; existing results unchanged.
- **MAJOR**: anything that changes a result for the same answers. The
  snapshots in `tests/engine.test.ts` are the contract: a change to them is a
  rules change, reviewed as one with both consumers.

To release: bump `version` in `package.json`, add a `CHANGELOG.md` entry,
merge to `main`, then `git tag vX.Y.Z && git push origin vX.Y.Z`. Then bump
the `#vX.Y.Z` in kmch-screening-backend and kmch-screening-frontend (Dependabot
opens those pull requests) and release them together.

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
