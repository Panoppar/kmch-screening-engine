# kmch-screening-engine: instructions for AI assistants

This repo is the shared scoring engine, part of the KMCH stack (overview: kmch-bi `docs/stack.md`).

## Keep the runbook current

The operations runbook for all eight KMCH repos is kmch-bi's `docs/runbook.html` (https://github.com/Panoppar/kmch-bi/blob/main/docs/runbook.html).
When a change affects how the stack is run, update the runbook in the same piece of work,
including its "Last updated" date. From another repo, make the matching change in kmch-bi too.
In your summary, say which runbook section you updated, or why none needed it.

"How the stack is run" means: commands or start order; ports, domains or networks; services in a
compose file; settings in a `.env.example`; accounts or permissions; the schedule; backups;
Caddy / HTTPS; branch rules; release steps; a new known issue or its fix.

In this repo that includes:

- the release steps (README, "Versioning") and which tag the apps use

## Other rules

- `main` is production-ready. Dev-only material (mock data, demo settings, scratch tools) lives under `dev/` on the `dev` branch. Work goes to `main` by pull request, then `main` is merged into `dev`; never the other way.
- Never commit `.env` files or secrets; `.env.example` leaves passwords blank.
- A change to a result for the same answers is a MAJOR version; the test snapshots are the contract.
