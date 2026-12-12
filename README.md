# kod-psm

The Polish Youth Association (PSM) staff portal, live at [portal.polishyouth.org](https://portal.polishyouth.org).

- **Frontend (this repo):** `apps/psm-portal`, a Next.js static export hosted on GitHub Pages.
- **Backend (separate repo):** Wix Velo functions and Wix CMS data on the PSM Wix site. The code
  is in the private repo `michal-bienias/psm`.

Staff sign in with their `@polishyouth.org` Google account. The portal covers member onboarding
(queue, approval, welcome email, certificate), volunteer onboarding, job listings and applicants,
the org chart, a member data viewer and temporary access requests.

## Develop

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static export -> apps/psm-portal/out
pnpm lint
pnpm typecheck
```

To talk to a backend locally, create `apps/psm-portal/.env.local`:

```bash
NEXT_PUBLIC_WIX_FUNCTIONS_BASE=https://<wix-site>/_functions
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<google-oauth-web-client-id>
```

## Ship

- Work on a branch and open a pull request. `ci.yaml` builds, lints and typechecks it.
- Merging to `main` deploys to GitHub Pages (`pages.yaml`). There is no staging environment.
- A feature that needs a backend change also needs a pull request in `michal-bienias/psm`.
  Merge the backend first.

`security.yaml` runs report-only scans (Gitleaks, pnpm audit, Semgrep, Trivy, zizmor) on push to `main`.

## Layout

```text
apps/psm-portal/     the portal (pages in src/app, backend client in src/lib/wixApi.ts)
docs/                delegation-prefixes.json (member ID prefix codes)
.github/workflows/   ci.yaml, pages.yaml, security.yaml
```

`CLAUDE.md` and `apps/psm-portal/CLAUDE.md` hold the working rules for Claude sessions.
