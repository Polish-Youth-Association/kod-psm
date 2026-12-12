# psm-portal

Next.js 16 (App Router), React 19, Tailwind CSS 3, TypeScript. Built as a static export and hosted
on GitHub Pages. No server: the browser calls the Wix Velo backend (`michal-bienias/psm`) through
`src/lib/wixApi.ts`. See the root `CLAUDE.md` for commands, shipping rules and constraints.

## Pages and the endpoints they call

Endpoints are Wix HTTP functions at `NEXT_PUBLIC_WIX_FUNCTIONS_BASE` (`/_functions/<name>`),
defined in `src/backend/http-functions.js` of the Wix repo.

| Route | What it does | Endpoints |
|-------|--------------|-----------|
| `/` | Home: tool cards | none |
| `/onboarding-queue` | Pending member sign-ups: assign ID, approve (welcome email + certificate) or delete | `GET/DELETE /queue`, `POST /approve`, `GET /memberIds` |
| `/member-onboarding` | Send a member welcome email by hand, with certificate | `POST /member` |
| `/volunteer-onboarding` | Onboard a volunteer: Workspace account, groups, Slack, agreement | `POST /volunteer`, `POST /volunteerFinish` |
| `/listings` | Volunteer job listings: create, publish, close | `GET/POST /jobs`, `GET /org` |
| `/applicants` | Applicants per listing: status and internal notes | `GET/POST /applicants`, `GET /jobs` |
| `/org` | Org chart from Google Workspace | `GET /org` |
| `/data` | Read-only member data viewer (members of `cms-viewers@` only) | `GET /cms` |
| `/access` | Access vault: request, approve, revoke temporary inbox or data access | `GET/POST /vault` |
| `/chat` | PSM assistant (Groq, via the backend) | `POST /chat` |

Navigation groups pages into sections ("Volunteers", "Members") in `src/components/topNav.tsx` and
`sectionTabs.tsx`. A new page needs an entry there and usually a card on the home page.

## Shared pieces

- `src/components/clientShell.tsx`: sign-in gate and page frame
- `src/components/userContext.tsx`: the signed-in user
- `src/components/toast.tsx`, `field.tsx`, `icons.tsx`: use these before adding new UI primitives
- `src/lib/googleAuth.ts`: Google sign-in and ID token refresh

## Styling

Tailwind with PSM brand tokens in `tailwind.config.ts`:

| Token | Value | Usage |
|-------|-------|-------|
| `brand-red` | `#C8102E` | Primary buttons, active nav, accents |
| `brand-red-dark` | `#A00D24` | Button hover |
| `brand-red-light` | `#FEF2F4` | Icon backgrounds, active nav background |
| `brand-dark` | `#111827` | Body text |
| `brand-gray` | `#6B7280` | Secondary text |
| `brand-border` | `#E5E7EB` | Card and input borders |
