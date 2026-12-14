# __SITE_NAME__

Built from the [site-bootstrap](https://github.com/ozand/site-bootstrap) template.

- **Stack:** Astro 7, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Editing:** GitHub/local file edits, with an optional local Keystatic profile; not part of the public static artifact
- **Data:** no database; all content is Markdoc in `src/content/`

## Develop

```bash
npm ci            # requires the committed package-lock.json
npm run dev       # http://localhost:4321
npm run verify    # type check + lint
npm run build     # static production artifact under dist/ for Nginx/CDN
```

The template commits an npm lockfile (lockfile v3) and supports Node.js ≥22.12.0
with npm ≥9.6.5. Use `npm ci` for clean, reproducible installs; it fails when the
lockfile and `package.json` drift. If dependencies are intentionally changed,
regenerate the lockfile with npm and commit both files together.

## Editor profile

The default `astro.config.mjs` is the public static profile and deliberately
omits the Keystatic integration. For optional local Keystatic editing, use the
separate `astro.config.editor.mjs` with `npm run dev:editor` or
`npm run build:editor`; keep `keystatic.config.ts` in `local` storage mode. GitHub
pull requests and regular file edits are the shared/reviewed workflow. A hosted
Keystatic editor, GitHub storage/OAuth setup, and private editor host are outside
the supported template model and require a separate decision. This local Node
profile is not a public deployment artifact.

## Content

- Posts: `src/content/posts/*.mdoc` — edit via Keystatic or any editor
- Schemas: `src/content.config.ts` (Zod) + `keystatic.config.ts` (CMS) — keep in sync
- New posts default to `draft: true`

## For agents

Read `AGENTS.md`. Entry point for Claude Code: `CLAUDE.md`. Skills: `.agents/skills/`.
