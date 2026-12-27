# site-bootstrap

A complete **agent-operated Astro site factory**: a reusable template, portable agent skills, and guidance for scaffolding, design, content, SEO/GEO, performance, accessibility, security, publication, and maintenance.

Every site created from this repo follows the same architecture:

- **Stack:** Astro 7 + React 19 + TypeScript + Tailwind CSS + shadcn/ui
- **Editing:** GitHub/local file edits, with an optional local Keystatic profile; the public static artifact has no editor UI
- **Data:** database-less. Git is the single source of truth — all content lives as Markdown/Markdoc files in the repo
- **Operation:** designed to be built, maintained, and content-managed by AI agents working alongside humans
- **Hosting:** Vercel, Netlify, Cloudflare, or a plain VPS (Node adapter + Docker configs included)

## Repository layout

| Path | Purpose |
| :--- | :--- |
| `templates/base-astro/` | The site template: full Astro skeleton with Keystatic, shadcn, content collections |
| `skills/` | Portable Agent Skills copied into every new site (`.agents/skills/`) |
| `scripts/create-site.mjs` | Scaffolder: template → new site folder with placeholders replaced |
| `docs/user-guide/` | For humans: getting started, GitHub/local content editing, hosting (Russian) |
| `templates/base-astro/DESIGN.md` | Template design-system tokens (DESIGN.md format) copied into every new site |
| `docs/agent-guide/design-workflow.md` | Agent workflow: how to read and update DESIGN.md |
| `docs/architecture/` | Architecture Decision Records |
| `hosting/vercel/`, `hosting/vps/` | Deployment configs per platform |
| `kb/` | Knowledge base: portable lessons learned across sites |

For VPS setup, GitHub auto-deploy, public release verification, and rollback,
see the [Coolify deployment guide](hosting/coolify/README.md) (Russian).

## Quick start

Requires Node.js ≥22.12.0, npm ≥9.6.5, and Git.

```bash
# 1. Create a new site from the template
node scripts/create-site.mjs --name my-site --domain example.com --target ../my-site

# 2. Install and run
cd ../my-site
npm ci
npm run dev
# Public static profile: http://localhost:4321
# Optional local editor profile: npm run dev:editor
```

See `docs/user-guide/getting-started.md` for the full walkthrough (in Russian), `docs/agent-guide/bootstrap-workflow.md` for the agent workflow, and `docs/agent-guide/generated-site-handover.md` for the separated static-release handover.

## Principles

1. **Git is the database.** No external content store. Content edits are commits — reviewable, revertible, agent-friendly.
2. **One substrate for humans and agents.** Humans edit through GitHub, local files, or the optional local Keystatic profile; agents edit files directly. All changes remain reviewable in git.
3. **Contracts over conventions.** Content schemas (Zod), agent rules (`AGENTS.md`/`CLAUDE.md`), and verification commands (`npm run verify`) ship with every site.
4. **Hosting-agnostic.** The default public profile builds static output. Choose hosting per site; provider-specific guidance lives in `hosting/`.
