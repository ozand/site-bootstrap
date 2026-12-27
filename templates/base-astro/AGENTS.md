# __SITE_NAME__ — Agent Guide

Site built from the **site-bootstrap** template: Astro 7 + React 19 + TypeScript + Tailwind CSS + shadcn/ui + Keystatic CMS. Database-less — git is the single source of truth for all content.

## 1. Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Static-profile dev server at `http://localhost:4321` |
| `npm run dev:editor` | Optional local Keystatic editor using `astro.config.editor.mjs` |
| `npm run build:editor` | Build the optional local Keystatic profile |
| `npm run verify` | astro check + eslint. Run before every commit |
| `npm run build` | Production build. Run after structural changes |
| `npm run preview` | Preview production build |

## 2. Design system

The site's visual identity is defined in [`DESIGN.md`](./DESIGN.md) using the
[google-labs-code/design.md](https://github.com/google-labs-code/design.md) format.
Read it before any UI or styling change. Use declared tokens for colors, typography,
spacing, and rounding values. Do not autonomously restyle the site — design changes
require a human-agreed brief or issue. See the
[design workflow](https://github.com/ozand/site-bootstrap/blob/main/docs/agent-guide/design-workflow.md)
for the full protocol and adoption boundaries.

Validate with `npx @google/design.md lint DESIGN.md` (on-demand, not a project dependency).

## 3. Architecture rules

1. **Content = files in git.** Blog posts are Markdoc (`.mdoc`) files in `src/content/posts/`. Humans edit through GitHub or local files; the optional local Keystatic profile is a file-editing tool. Agents edit files directly. All changes use the same git substrate.
2. **Schema sync (CRITICAL):** `keystatic.config.ts` (CMS fields) and `src/content.config.ts` (Zod schema) describe the same files. Any field change goes to BOTH files in the same commit.
3. **No database.** Do not add Supabase/Postgres/ORM. If persistent state is genuinely needed, raise it with the owner first — it is an architecture change.
4. **Prefer static:** `.astro` for pages/layouts, React (`.tsx`) only for interactive islands. Use `client:load`/`client:visible`; avoid `client:only` unless the component cannot render on the server. The public profile is static; editor routes exist only in the optional local profile, not as a hosted service.
5. **Routing:** file-based only. No client-side routers. Links are plain `<a>`.
6. **UI:** reuse `src/components/ui/` (shadcn). Add new shadcn components via `npx shadcn@latest add <name>`, do not hand-roll primitives.
7. **Styling:** Tailwind utility classes + CSS variables from `src/styles/globals.css`. No new CSS files without reason.
8. **Drafts:** new posts default to `draft: true`. Pages filter `!data.draft`. Publishing = flipping the flag in a reviewed commit.

## 4. Verification protocol (MANDATORY)

"It should work" is unacceptable.

1. `npm run verify` before every commit.
2. `npm run build` after structural changes (new routes, config, dependencies).
3. New route → `curl -I http://localhost:4321/<path>` expecting 200.
4. Content change → confirm the page renders in the selected profile and the entry passes schema validation (build fails loudly on schema violations).

## 5. Content workflow

1. Create post: add `src/content/posts/<slug>.mdoc` with valid frontmatter (see existing posts), or via Keystatic UI.
2. Slugs are kebab-case. The file name is the slug (`post.id`).
3. Keep `description` filled — it is the meta description.
4. Draft → review → set `draft: false` → commit.

## 6. Hosting

When deploying this site on a VPS with Coolify, follow the
[Coolify deployment guide](https://github.com/ozand/site-bootstrap/blob/main/hosting/coolify/README.md)
for setup, GitHub auto-deploy, public release verification, and rollback.

The public build profile uses Astro `output: 'static'` and emits files under
`dist/` for Nginx/CDN publication. The public artifact does not include a Node
server runtime or the Keystatic editor surface. The public static config also
omits the Keystatic integration so its server routes cannot enter the artifact.

Keystatic is optional and local-only. To edit through its UI, use
`astro.config.editor.mjs` with `npm run dev:editor`; keep `keystatic.config.ts`
in its default `local` storage mode. GitHub is the shared editing and review
workflow. A hosted Keystatic service, including GitHub storage/OAuth, is outside
the supported template model and requires a separate product and access-model
decision. Do not treat the public static artifact as an editor host.
Platform-specific configuration belongs in the site-bootstrap `hosting/` guidance.

## 7. Skills

Portable Agent Skills live in `.agents/skills/`. Prefer them over external guidance on conflict. Improvements that generalize should be upstreamed to the site-bootstrap repository.
