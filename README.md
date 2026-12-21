# MMS Studio

**MMS Studio by Kukiriza Trust** — a storytelling, AI-assisted production, social publishing and creator-intelligence workspace.

> **Build status (21 December 2026):** private GitHub repository and working web build foundation. The responsive web app, account flow, database schema and social connection interface compile successfully. This is not yet a live public service: Supabase authentication and provider connections need a configured active backend, approved legal documents and credentials.

## Original vision preserved

MMS Studio remains more than a scheduler. Its centre is African and global storytelling: Story Workshop, Story Bible, episodic continuity, AI-assisted scripts and narration, visual production, video vault, multi-account Social Command, calendar, analytics, revenue tracking, team roles, backups and a refined editorial dashboard.

## Expanded features

Research provenance and citations, cultural review, character/timeline continuity checks, asset licences and releases, storyboards, transcription and subtitles, localized variants, per-network previews, approval queues, comment moderation, campaigns, UTMs, partner/creator CRM, A/B experiments, accessibility checks, automation jobs, API health, audit trails, export/restore and data deletion are included in the product roadmap.

## Current implementation

- React + Vite + TypeScript responsive web client with editorial design and light/dark theme.
- Sign up, sign in, email verification flow, password reset/recovery and Google OAuth entry point (provider credentials are still required).
- Supabase Postgres schema with workspaces, roles and Row Level Security.
- Terms/Privacy acceptance gate with version records.
- Social account connection screen and a server-only Upload-Post profile/JWT integration function.
- GitHub Actions type-check/build workflow and downloadable web bundle artifact.
- Installable PWA shell; private user data and provider API requests are not cached.

## Important setup gates

1. The Supabase account's previously found project is INACTIVE. It has not been restored or modified. Create a new dedicated project or explicitly decide to restore that old project after reviewing its data.
2. Apply `supabase/migrations/0001_initial_schema.sql`, then `0002_legal_acceptance_insert.sql`.
3. Configure the Supabase URL and public anon/publishable key in `web/.env.local`. The service-role key is never put in browser code.
4. Finalize the legal documents with a qualified Ugandan lawyer. They are explicitly **drafts**, not legal advice or public-use agreements. Keep payment collection disabled.
5. Review the Uganda-specific privacy checklist, including PDPO registration and data-protection officer questions, before processing real user data.
6. Only after approval, store the Upload-Post API key as a Supabase Edge Function secret; configure allowed origin and public app URL; deploy `social-command`; enable it for a controlled test.
7. Connect each account through its platform's own authorization page and review the requested permissions. Platform minimum ages, app review, business/creator-account and plan requirements still apply.

## Social networks and provider limits

The first publisher adapter is Upload-Post. Its current API describes video/photo/text publishing for TikTok, Instagram, LinkedIn, YouTube, Facebook, X, Threads, Pinterest, Bluesky, Google Business, Mastodon, WordPress and several community channels. Supported formats vary. Reddit is currently unavailable through this provider. WhatsApp Business is messaging-only; Twitch is read-only. Some networks need platform app review or different permissions. The connected provider plan inspected during setup reported 10 monthly uploads and X not entitled, so verify quota and pricing before real use.

MMS does not claim universal social-network support. Direct official APIs can be added behind the provider adapter when a provider does not support a feature. It does not scrape private pages or bypass API restrictions.

## Connected tools and separate authorizations

The ChatGPT-side connections observed include GitHub, Upload-Post, Google Drive, Google Super App, Notion, Gmail and Supabase. Canva, HeyGen and Higgsfield are available as creative-tool surfaces; Composio can orchestrate supported app workflows. Telegram, Airtable and Hugging Face were not confirmed active in the latest connection inventory. These ChatGPT connections are not automatically credentials accessible by a separate MMS deployment. MMS requires its own allowed API/OAuth setup and user consent.

## Repository layout

- `web/` — React/Vite/TypeScript SPA and PWA shell.
- `supabase/migrations/` — initial Postgres schema and RLS.
- `supabase/functions/social-command/` — server-side social provider connection flow.
- `docs/` — product, architecture, integrations, security, roadmap and launch documentation.
- `docs/legal/` — draft legal notices/policies for qualified review.
- `.github/workflows/` — automated build validation.

## Run locally

1. Set up a Supabase project and apply both SQL migrations in order.
2. Copy `.env.example` to `web/.env.local` and add Supabase URL and anon/publishable key.
3. From `web/`, run `npm install` and `npm run dev`.
4. Configure Supabase email confirmation and the Google OAuth redirect settings if using Google sign-in.
5. Read `docs/SUPABASE_SETUP.md`, `docs/SECURITY.md` and `docs/LAUNCH_CHECKLIST.md` before connecting real accounts.

## Core documentation

- [Product vision](docs/PRODUCT_VISION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Social and app integrations](docs/INTEGRATIONS.md)
- [Connected plugin catalogue](docs/PLUGIN_CATALOG.md)
- [Authentication and security](docs/SECURITY.md)
- [Supabase setup](docs/SUPABASE_SETUP.md)
- [Launch checklist](docs/LAUNCH_CHECKLIST.md)
- [Uganda privacy compliance checklist](docs/UGANDA_PRIVACY_COMPLIANCE.md)
- [Privacy Policy draft](docs/legal/PRIVACY_POLICY_DRAFT.md)
- [Terms of Service draft](docs/legal/TERMS_OF_SERVICE_DRAFT.md)
- [Cookie Policy draft](docs/legal/COOKIE_POLICY_DRAFT.md)
- [Acceptable Use draft](docs/legal/ACCEPTABLE_USE_POLICY_DRAFT.md)
- [Content, copyright and AI draft](docs/legal/CONTENT_AND_AI_POLICY_DRAFT.md)
- [Community Guidelines draft](docs/legal/COMMUNITY_GUIDELINES_DRAFT.md)
- [Data Processing Addendum draft](docs/legal/DATA_PROCESSING_ADDENDUM_DRAFT.md)
- [Age and platform eligibility](docs/AGE_AND_PLATFORM_ELIGIBILITY.md)

**Payments are not enabled.** Billing, paid subscriptions and financial transactions must not be switched on until the operator, consumer terms, adult eligibility/guardian process and payment provider have been approved and tested.

Brand direction: warm ivory, forest green, charcoal and antique gold; editorial typography; accessible contrast; a distinctly African storytelling identity.

© Kukiriza Trust. Private project.
