# dev branch: development material for the screening engine

This branch is `main` plus development-only material. **Never publish or
build releases from it.** `main` is merged into `dev` (never the other way);
new work goes to `main` through a feature branch and pull request.

There is no dev-only code yet: the sample patients the tests need are test
fixtures and stay on `main` in `tests/fixtures/`, outside the build. Put
experiments, scratch rule tables or demo data here, under `dev/`.
