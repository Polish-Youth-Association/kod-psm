# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this repo is

The **PSM staff portal** (Polish Youth Association): one Next.js app, `apps/psm-portal`, built as a
static export and served from **GitHub Pages** at `portal.polishyouth.org`.

**The backend is not in this repo.** It is the Wix Velo code of the live Wix site, in the private
repo **`michal-bienias/psm`** (`src/backend/`). Data lives in Wix CMS collections, secrets in Wix
Secrets Manager. This repo used to carry a copy under `wix-velo/`; it went stale and was removed.
Do not recreate it. Read and change backend code in `michal-bienias/psm`.

## Commands

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static export -> apps/psm-portal/out
pnpm lint
pnpm typecheck
```

There are no tests. `pnpm build`, `pnpm lint` and `pnpm typecheck` are the checks, and CI runs all
three on every pull request (`.github/workflows/ci.yaml`).

## How a change ships

- **Merge to `main` deploys to production** (`.github/workflows/pages.yaml`). There is no staging.
- A feature that needs a new or changed endpoint is **two pull requests**: the endpoint in
  `michal-bienias/psm` and the UI here. Link each from the other, and say which must merge first.
  Merging the portal before its endpoint is live breaks that page for staff.
- Anything that needs a manual step outside git (a Wix CMS collection or field, a Wix secret, a
  Google Admin scope or group, a repo Actions variable) goes in the PR description under
  "Manual steps". Only Michal can do those.

## Portal rules

- **Static export only**: no API routes, no server components that fetch, no `next/headers`,
  no `next/image` (use `<img>`).
- All backend calls go through `apps/psm-portal/src/lib/wixApi.ts`, which sends the Google Sign-In
  ID token as a bearer token. Add new endpoints there, typed.
- Sign-in is Google Identity Services (`src/lib/googleAuth.ts`), `@polishyouth.org` accounts only.
  The backend re-checks every request; the portal's gate is a convenience, not the security boundary.
- Keep `postcss.config.js` as CommonJS, keep `turbopack.root` in `next.config.ts`, and keep the
  `postinstall` patch (`scripts/patch-next-node22.js`). Each fixes a real build failure.

See `apps/psm-portal/CLAUDE.md` for pages, endpoints and styling.

## Environment

Build-time public variables, set as repo Actions *variables* for CI and in
`apps/psm-portal/.env.local` for local work (never commit `.env` files):

- `NEXT_PUBLIC_WIX_FUNCTIONS_BASE` (Actions variable `WIX_FUNCTIONS_BASE`)
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (Actions variable `GOOGLE_OAUTH_CLIENT_ID`); must equal the Wix
  secret `GOOGLE_OAUTH_CLIENT_ID`

## Other files

- `docs/delegation-prefixes.json`: member ID prefix codes (DNY, DCH, ...) and what they mean.
- `apps/psm-portal/public/code_assets/`: certificate template, font and email images. The backend
  and the emails it sends load these from `portal.polishyouth.org/code_assets/`, so do not rename
  or delete them.
- `.github/workflows/security.yaml`: report-only scans on push to `main`.
