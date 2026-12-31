# Xentra

Xentra is an AI-native operating group building vertical companies for markets
where information is fragmented, judgment is expensive, and delivery still
requires accountable operators.

[View the public group site](https://xentra-v1.vercel.app/)

[Read the founder letter](https://xentra-v1.vercel.app/letter) — a short note
on judgment, accountability, and why three very different markets break at the
same moment of doubt, followed by nine public product paths across the three
operating companies.

## Operating companies

- [AI Agent Coach](https://agentcoach-three.vercel.app/) — AI capability for
  teams adopting AI into real workflows.
- [Localhost](https://localhostglobal.vercel.app/) — private cultural travel
  through trusted local hosts.
- [BioAxis](https://bioaxisv3.vercel.app/) — sourcing intelligence for life
  science consumables.

## Operating principles

- Problem before technology.
- Evidence before reach.
- Delivery before scale.

The public site links each company to live product evidence. It does not claim
customers, commercial performance, funding, or legal status without a source
that can be independently verified.

## Development

```bash
pnpm install
pnpm dev
```

## Validation

With Node 24 available, run the complete local gate:

```bash
pnpm check:local
```

It tests, lints, and builds a temporary copy of the current source under
`artifacts/local-checks/`, then runs smoke on a loopback port. It reuses installed
dependencies without copying dotenv files or replacing the checkout's `.next`.
An existing preview can remain running. The command cleans up its workspace
and servers and atomically writes `artifacts/local-checks/latest.json`.
It does not deploy, verify external company sites, or use public deployment
configuration inherited from your shell. Browser checks are opt-in.

Run `pnpm check:local --fixtures` to also rehearse the custom build-record and
email-rendering modes using reserved `.test` addresses. It neither visits these
addresses nor sends mail. Both fixtures stay in the temporary workspace. Use
`pnpm build` separately to refresh a production-mode preview of this checkout.
After dependency installation, the build and local smoke do not need to fetch
fonts. The web fonts and cover subsets ship with their
[sources and license files](src/app/fonts/README.md). The build generates six
PNG routes for the bilingual homepage and founder letter. Homepage metadata,
manifests, search descriptions and artwork use `homeIdentity` in `src/lib/site-meta.ts`.

The individual commands remain available:

```bash
pnpm lint
pnpm test
pnpm build
SMOKE_BASE_URL=http://127.0.0.1:3101 pnpm smoke
```

Run `pnpm start --hostname 127.0.0.1 --port 3101` after building and before smoke.
Unit tests use Node 24's built-in TypeScript support and do not require a
browser. They cover navigation state, local link validation, and public
configuration. Smoke checks generated bilingual routes, script-free 404 recovery,
local link targets, metadata, security headers, referenced CSS, scripts and
preloaded fonts, and share and optimized image responses. It does not simulate
a browser.

Run the separate read-only Chromium check for the short-viewport mobile menu with enlarged text,
bilingual portfolio, and keyboard recovery from a 404. It also checks that
switching languages keeps the current portfolio chapter, founder-letter
section, or expanded directions in view, and that browser history closes an
open mobile menu and restores section focus. It does not follow external links.
The native mobile menu is tested with JavaScript disabled, script requests
blocked, and delayed scripts resuming while the menu is in use.
Failures identify the scenario and the failed phase.
Start a local production build first, or pass the production origin and
full release SHA to check an existing deployment.

```bash
pnpm exec playwright-core install chromium
SMOKE_BASE_URL=http://127.0.0.1:3101 pnpm smoke:browser
```

Set `SMOKE_BROWSER_EXECUTABLE` to the path of an installed Chromium or Chrome
binary to reuse it instead of downloading a test browser. This is an optional
development check; it uses a fresh browser context and does not send inquiries.
To run it on the same isolated build as the local HTTP check, use
`pnpm check:local --browser`. The local report records browser status and the
number of completed scenarios separately from the HTTP assertions.

Install the optional WebKit engine to run the bilingual browser scenarios. They
cover native mobile navigation, script delivery and focus handoff, and reading
portfolio chapters without JavaScript, including the direct alternate-language
links in each chapter. Both engines check that focusing the directions
disclosure preserves its location when switching languages, that expanded
directions links land with both title and body visible on mobile, that short
viewports keep directly linked section headings visible, and that company
context remains visible while scrolling through evidence and releases at the
end of its chapter. Both engines check that all three company links and both opening actions fit at
thirteen phone, tablet and desktop sizes from 320 × 568 to 1536 × 864. The
English heading must fit in three lines and the Chinese in two. On desktop, each
keyboard focus change must highlight its corresponding diagram node.
They also exercise a language round trip from all three
stacked company cards using the keyboard and pointer. They verify that the
overview links lead directly to the same tasks as the partnership section.
All six overview actions must fit at those thirteen sizes. Focusing the sticky
language control must preserve the scroll position and overview target. With scripts disabled,
switch languages at the overview and recheck all actions at 320 × 568,
568 × 320 and 844 × 390. At the same sizes, open each chapter, check that
all four links fit, confirm English destinations are labelled on Chinese
pages and use browser Back to return to all six overview actions.
With 200% default text, Chromium checks homepage, letter and privacy headings
and navigation for split English words, unintended Chinese title breaks and
horizontal overflow at 320, 360 and 390 pixels.
On the founder letter, check all three links to the localised examples,
use browser Back from an example and a company chapter to resume at that
company, then switch languages at the third company.
At `#contact`, check that the channel status and all three business links
are visible before the partner profiles down to 320 × 568 without scripts.
Check the mobile menu, tablet language switch, and short landscape phones
from 568 × 320 to 844 × 390. The language link must retain the business
section even if scripts do not load.
On landscape phones, follow the opening link to the operating model, check
the first action is on screen and confirm the company selector stays in place.
Example checks cover keyboard selection, history, stable positioning and
language changes. The sample output and its actions precede the four steps.
Each example links back to its own chapter. The Shanxi example opens the
specific route and a traveler inquiry with Shanxi selected. General company
links still open the unselected traveler form. Test the action links and
chapter round trip down to 320 × 568 with scripts disabled. Both engines
also check the landscape chooser and direct example language switching
without scripts, including focus while delayed scripts resume.
The selected example and open company archive both have
shareable fragment URLs. Both engines check footer touch targets without scripts
and verify that direct company and language-switch links keep chapter titles
above the fold on a short viewport.
On macOS this pass uses Option+Tab to reach links and does not change Safari
or system keyboard settings. It does not replace testing on a physical iPhone.

```bash
pnpm exec playwright-core install webkit
SMOKE_BASE_URL=http://127.0.0.1:3101 pnpm smoke:browser --webkit
```

Use `SMOKE_BROWSER_EXECUTABLE` only if you need to point at a different
executable for the selected engine.

Run `pnpm check:local --webkit` to include WebKit in the isolated gate, or
`pnpm check:local --browser --webkit` to run both engines against the same
production build. The local report keeps Chromium's `browserChecks` and
`browserScenarios` separate from WebKit's `webkitChecks` and
`webkitScenarios`. For this gate, use `SMOKE_WEBKIT_EXECUTABLE` to override
the WebKit executable without changing the Chromium executable.

Set `SMOKE_EXTERNAL=1` to check live operating-company homepages, product
paths, and the public build record when shown. The external pass is read-only
and reports all destination differences together, without submitting forms.
When Localhost or Agent Coach serves a public revision header, the report
lists the request paths for revisions actually observed on its HTML responses.
Missing, invalid, or mixed values are reported separately from the content
checks. Revision reports omit queries and fragments.

The same pass records the BioAxis revision reported by its public `GET /api/rfq`
status endpoint. It prints only a valid Git SHA or a missing, invalid, or
unavailable diagnostic. This is optional metadata about that endpoint, not a
version assertion for the BioAxis HTML pages or a test of RFQ submissions.

To verify a release, run smoke with `SMOKE_BASE_URL` set to the public URL and
`SMOKE_RELEASE_SHA` set to the full accepted Git commit. The production build
returns `X-Xentra-Revision` using Vercel's system-provided Git SHA when available;
the check fails if the header is absent or a different revision is serving.
Immediately after a rollout, optionally set `SMOKE_RELEASE_ATTEMPTS=6` to
recheck the bilingual documents, recovery pages, and six share images at
four-second intervals. It proceeds only once all of them return the requested
revision in the same check, and validates the status, links, and content of
those exact responses. A route
that cannot be reached counts as a mismatch for that snapshot; the final
diagnostic lists unavailable routes along with any stale or missing revisions.

The current local review and acceptance criteria are recorded in
[the optimization report](docs/optimization-2026-11-09.md). Browser verification
and external delivery are reported separately from successful local checks.

## Public configuration

Canonical URLs, share-image origins, structured data, and sitemap URLs use
`NEXT_PUBLIC_SITE_URL`, then `VERCEL_PROJECT_PRODUCTION_URL`, then the existing
Xentra default. Temporary `VERCEL_URL` previews do not change that identity.
An override must be an HTTPS origin without credentials, base path, query, or hash.
Page modification dates are maintained separately from public evidence dates.

Verified company URLs can be replaced at build time with
`XENTRA_AGENT_COACH_URL`, `XENTRA_LOCALHOST_URL`, and
`XENTRA_BIOAXIS_URL`. These override the current visit links, not the historical
screenshot sources or separately verified product paths. The public
build-record profile can be replaced with
`XENTRA_CONTACT_URL`; it is not presented as a private contact channel.

An email is published only when `XENTRA_CONTACT_EMAIL` is a single plain mailbox
and `XENTRA_CONTACT_EMAIL_VERIFIED=1` is supplied. The flag records owner
verification; syntax checks and local rendering do not prove delivery.

## Content integrity

The company chapters use [attributed imagery and dated archives](docs/portfolio-images.md).
The three featured task links point to workflow previews, a travel inquiry and a
sourcing request. The operating examples in `src/lib/content.ts` describe
hypothetical decisions and illustrative outputs. Keep these separate from
actual company records, customer work and the dated screenshots.

In profile mode the public build link stays in the footer.
Only a verified email can enable a direct group contact action.

Portfolio evidence may describe only capabilities currently visible on the
linked public company sites. Do not add customer names, commercial metrics,
contracts, funding, or operating claims without a source that can be verified.
