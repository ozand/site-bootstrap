# Local Keystatic editor profile

The supported editing model is GitHub plus a user's local editor. This document
covers the optional local Keystatic profile, not a hosted web editor, authentication
proof, or production rollout. Use GitHub for shared/reviewed changes and regular
local editors or Keystatic local mode for personal file edits. The optional
profile is intentionally separate from the public static Nginx boundary.

## Topology

```text
GitHub repository (source/content)
          ^
          | GitHub pull requests / reviewed file changes
user's local editor (Keystatic local mode or regular editor)
          |
          | build input only; never public serving
separate build host --> public static dist/ --> versioned VPS release/current --> Nginx
```

When explicitly used for local authoring, Keystatic runs through the generated
site's `astro.config.editor.mjs` profile on the user's workstation. It is separate
from the public static profile. The public profile omits the Keystatic integration
and emits only static `dist/` files. The public VPS must not run Node/SSR,
Keystatic, or a database for this site.

## Configuration contract

1. Check out the intended GitHub revision locally.
2. Use the explicit local editor commands:

   ```bash
   npm ci
   npm run dev:editor
   # or: npm run build:editor
   ```

3. Keep `keystatic.config.ts` in its default `local` storage mode. The local
   profile writes to the working copy; shared/reviewed edits go through GitHub
   pull requests or regular file edits.
4. Do not configure a hosted editor, OAuth credentials, or a private host for
   this profile. Never commit credentials or place them in `dist/`.

## Verification contract

The following checks are safe without any hosted-editor or OAuth setup:

```bash
npm ci
npm run verify
npm run build             # public static profile
npm run build:editor      # optional local editor profile
```

Inspect the outputs:

- public build: static `dist/index.html` and representative pages; no
  `dist/server/`, Node entrypoint, or Keystatic route bundle;
- optional editor build: server entry and Keystatic route bundle are present;
- `.env.example` has placeholders only;
- no credentials, cookies, tokens, private payloads, or session state are in
  source, artifact, or logs.

These checks prove configuration/build separation only. They do not provide an
identity boundary or prove any hosted authentication or authorization behavior.

## Safe deployment boundary

The optional local editor profile is not a deployment target. Do not point the
public Nginx root at the editor build or copy its artifact into the public static
release. Stop if a request implies hosting this profile; that would require a
separate product/access-model decision and verification scope.
