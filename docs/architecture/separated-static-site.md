# Separated static-site architecture and deployment contract

**Status:** accepted decision for the next implementation cycle
**Scope:** site-bootstrap-generated sites; static public publication

## Decision

GitHub is the sole source of truth for site code and content. The deployment pipeline separates three deployment responsibilities from
local content editing:

1. **GitHub repository** — stores reviewed source, Markdoc/content files,
   configuration, and versioned release history.
2. **Local editing** — personal edits use regular file editors or the optional
   Keystatic local profile. Shared/reviewed changes use GitHub and pull requests.
   A hosted/private Keystatic editor service is not supported by this architecture.
3. **Build host** — a local Docker or CI environment checks out a selected GitHub
   revision, runs `npm ci`, `npm run verify`, and `npm run build`, and emits the
   resulting static `dist/` artifact. The build input is the selected source
   revision plus its lockfile; credentials are injected by the host and are not
   stored in the artifact or repository.
4. **Public VPS** — receives only a verified, versioned static release artifact.
   Nginx serves the active release directory. The public VPS does not run Node,
   Astro SSR, Keystatic, or a database for this site. There is no public Node
   runtime.

The public publication boundary is the verified static artifact. A source commit
is not public until the build and promotion checks for its release complete.

## Responsibilities and boundaries

| Component | Owns | Must not own |
| --- | --- | --- |
| GitHub | source, review, history, release identity | runtime secrets or mutable public state |
| Local editor | personal working-copy edits | hosted editing, public traffic, or the production artifact |
| Build host | locked install, verification, static build, artifact digest | source-of-truth content edits or public serving |
| Public VPS/Nginx | static files, active pointer, HTTP/TLS delivery | Node/Keystatic runtime, database, source checkout, editing |

The optional local Keystatic profile is a file-editing tool, not an identity or
access-control boundary. GitHub's repository permissions and review workflow
control shared changes. Hosted Keystatic, OAuth setup, and remote editor access
are outside this decision and require a separate product/access-model decision.

## Build and artifact contract

A release build must identify:

- the GitHub commit/revision and repository;
- the exact `package.json` and lockfile used by `npm ci`;
- Node/npm versions and build configuration;
- successful `npm ci`, `npm run verify`, and `npm run build` results;
- the static artifact digest, output path, and release identifier;
- sanitized promotion and health-check results.

The artifact contains the public static output only. It must not contain
credentials, cookies, tokens, private payloads, editor session state, editor
configuration, or a source checkout. A missing or failed check blocks promotion.
The optional local editor profile is not bundled into `dist/` and is not a deployment target.

## Release, promotion, and rollback

Use an immutable release directory such as `releases/<release-id>/` on the public
VPS. The `current` pointer identifies the active release. A release ID is derived
from the source revision and build identity; it is not a mutable `latest` alias.

Promotion is:

1. copy the verified static artifact to a new release directory;
2. verify its digest and expected entry files;
3. atomically switch `current` to that directory;
4. check the public health route and required static routes;
5. retain the previous release until the new one is accepted.

Rollback is an atomic switch of `current` to the last accepted release, followed by
the same health and route checks. The release/build owner authorizes promotion and
rollback; the VPS operator executes the pointer change and reports the result.
No content or database restoration is implied because this architecture has no
runtime database. The public deployment has no runtime database at all.

## In scope for this decision

- source/build/public-host responsibilities and the local editing boundary;
- GitHub source-of-truth and pull-request-based shared editing;
- locked verification and static `dist/` artifact boundary;
- versioned release directories, active pointer, promotion, health checks, and
  rollback ownership;
- explicit prohibition of public Node/Keystatic runtime and databases.

## Out of scope and follow-up dependencies

This ADR does not implement the pipeline. Follow-up issues own the smallest
implementation slices:

- **#33** — configure the static build/output profile;
- **#34** — implement Docker/CI locked build and artifact verification;
- **#35** — publish versioned static artifacts to the VPS;
- **#36** — configure Nginx to serve only the active static release;
- **#37** — trigger build/promotion from an approved GitHub commit flow;
- **#38** — implement static-release rollback;
- **#40** — update generated-site handover documentation.

Authentication, network/Tailscale policy, proxy ACLs, provider credentials, and
production rollout require their own explicit decisions and verification. No
follow-up may infer those controls from this ADR or from an HTTP status alone.

## Revisit triggers

Revisit this decision if hosted editing is explicitly selected, runtime/user-generated
data is introduced, a provider requires server-rendered public routes, GitHub ceases to
be the content source of truth, or release retention/rollback requirements change.
