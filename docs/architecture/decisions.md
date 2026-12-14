# Architecture Decision Records

## ADR-001: Git as the only content store (no database)

**Date:** 2026-08-27 · **Status:** accepted

Sites built from this template store ALL content as files in git (Markdoc + JSON). No Supabase/Postgres/external CMS API.

**Why:**
- Agents operate best on files: diffs are reviewable in PRs, history and rollback are free, no API client or credentials needed.
- One substrate for humans (Keystatic UI) and agents (direct file edits) — both produce commits.
- Removes a whole class of failures observed in ai-business-catalyst: paused DB kills deploys, env prefix mismatches, seed fallbacks.

**Trade-off:** no user-generated runtime data (comments, form submissions). If a site needs that, it's a per-site architecture decision (external service or a DB added consciously), not a template default.

## ADR-002: Keystatic as CMS

**Date:** 2026-08-27 · **Status:** accepted for optional local editing; the original hosted editing option is superseded by the GitHub and local editing model ([#98](https://github.com/ozand/site-bootstrap/issues/98)).

**Why over alternatives:**
- Git-based: edits are commits; source of truth stays in the repo (Sanity/Contentful move content out of git → breaks the agent model).
- Astro-first integration (`@keystatic/astro`), with `/keystatic` available only in the optional local editor profile, not in the public artifact.
- TypeScript config (`keystatic.config.ts`) lives next to the Zod schema — one repo, one contract.
- The optional profile uses `local` storage and writes to the working copy. GitHub edits and pull requests operate on repository files directly; they do not require Keystatic `github` storage or OAuth.

**Trade-off:** schema is defined twice (Keystatic fields + Zod). Mitigation: the sync rule is pinned in every AGENTS.md/CLAUDE.md, and both files carry a header comment pointing at each other.

## ADR-003: Node adapter for the optional local editor; static public publication

**Date:** 2026-08-27 · **Status:** accepted, superseded for public deployment by [the separated static-site architecture](./separated-static-site.md)

The template's public profile uses Astro `output: 'static'` and emits static
`dist/` output for Nginx/CDN publication. This does not include a Node server
entrypoint or a public Keystatic runtime. The optional local Keystatic profile
uses `astro.config.editor.mjs` and local storage for personal file editing; it is
intentionally outside the public artifact. Hosted Keystatic editing and GitHub
storage/OAuth are not part of the supported model and require a separate decision.

**Why:** GitHub remains the source of truth while editing is isolated from public
serving. A local Docker/CI build host runs the locked verification/build pipeline,
and the public host receives only the verified artifact. The adapter and public
output profile are implementation follow-ups governed by
[the separated static-site architecture](./separated-static-site.md).

## ADR-004: Skills copied into each site, upstreamed here

**Date:** 2026-08-27 · **Status:** accepted

`create-site.mjs` copies `skills/` → `<site>/.agents/skills/` (snapshot, not submodule/symlink).

**Why:** each site repo stays self-contained (agents working in the site see skills without cloning the factory). Cost: drift. Mitigation: sync protocol in AGENTS.md §4 — generalizable improvements are upstreamed to site-bootstrap; bootstrap fixes propagate on maintenance passes.

## ADR-005: Implement the starter blue and Inter visual contract in generated sites

**Status:** accepted and implemented for newly scaffolded sites — [ADR-005 decision](./ADR-005-blue-inter-starter-visual-contract.md).

Implemented by closed [Issue #70](https://github.com/ozand/site-bootstrap/issues/70) and merged [PR #71](https://github.com/ozand/site-bootstrap/pull/71) (`c11a2cb`). The ADR's pre-implementation status and test table are historical; see its 2026-10-01 addendum for bounded completion evidence and residual limits. This does not claim production deployment or changes to existing generated sites.

## ADR-006: Upgrade the canonical template to Astro 7.3.5

**Status:** Accepted — [ADR-006](./ADR-006-upgrade-canonical-template-to-astro-7.md).
