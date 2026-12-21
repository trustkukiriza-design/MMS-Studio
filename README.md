# MMS Studio

**MMS Studio by Kukiriza Trust** — a storytelling, AI-assisted production, social publishing and creator-intelligence workspace.

> **Build status (21 December 2026):** private GitHub repository and initial product foundation. This is a project scaffold, not a live hosted service. Authentication becomes active after a Supabase project is configured; social publishing becomes active after the relevant provider credentials and social accounts are connected. Do not treat feature cards as proof that an integration is already authorized.

## The original vision is preserved

MMS Studio remains more than a scheduler. Its centre is an African and global storytelling studio: the Story Workshop, Story Bible, episodic continuity, AI-assisted scripts and narration, visual production, video vault, multi-account Social Command, content calendar, analytics, revenue tracking, team collaboration, Autopilot with human approval, and a refined editorial dashboard.

The expanded product also plans campaign management, approvals, a unified comments inbox, moderation queues, content localization, accessibility checks, rights and attribution records, trend research, link/UTM tracking, experiments, workflow templates, backups, exports, audit logs and provider health monitoring.

## Repository layout

- `web/` — lightweight React + Vite web client (runs in the browser; no local video rendering requirement).
- `supabase/migrations/` — Postgres schema, workspace membership and Row Level Security policies.
- `docs/` — product, architecture, integrations, security and legal drafts.
- `.github/workflows/` — build validation.

## Local development

1. Create a Supabase project and apply `supabase/migrations/0001_initial_schema.sql` in its SQL editor.
2. Copy `.env.example` to `web/.env.local` and set the Supabase project URL and anon/publishable key.
3. From `web/`, run `npm install` then `npm run dev`.
4. In Supabase Auth settings, set the site URL and add your local and production callback URLs. Enable email confirmation. Configure Google sign-in only after creating and verifying the OAuth credentials.
5. Read `docs/SECURITY.md` and `docs/LAUNCH_CHECKLIST.md` before inviting real users or connecting real social accounts.

## Recommended foundation

The browser client uses Supabase Auth and the public anon/publishable key. Database access is protected by Row Level Security. Provider secrets and social access tokens belong only in server-side Supabase Edge Function secrets or another secret manager. Never put a service-role key, Upload-Post API key, OAuth client secret or social access token in the browser, source control, screenshots or public issue.

Upload-Post is the first social-publishing adapter planned for MMS, with provider-specific adapters retained for future direct API integrations. The Composio connections available inside ChatGPT are useful for assisted workflows and operations, but they are not automatically credentials that a separately hosted MMS website can read. MMS needs its own approved OAuth/API setup.

## Important limitations

- Social networks require the user to authorize each account. Some capabilities require app review, business/creator accounts, scopes or platform approval.
- TikTok direct posts from unaudited apps are restricted to private viewing; the app must pass TikTok's audit for normal public visibility.
- The connected Upload-Post profile seen during project setup had no connected social destination. Its current account also reports a 10-call monthly API allowance, so build around a provider-neutral interface and verify plan limits before using it.
- Upload-Post's current API reference says Reddit publishing is unavailable; do not show it as a working publisher until an available provider is integrated.
- AI-generated stories, history and folklore must be reviewed and sourced. Distinguish documented traditions, adaptations and original fiction.
- Heavy AI/video workloads belong in hosted jobs or connected creative services, not on a low-resource desktop.
- Privacy Policy and Terms are drafts, not legal advice or final approved legal documents.

## Key docs

- [Product vision](docs/PRODUCT_VISION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Social and app integrations](docs/INTEGRATIONS.md)
- [Authentication and security](docs/SECURITY.md)
- [Privacy Policy draft](docs/legal/PRIVACY_POLICY_DRAFT.md)
- [Terms of Service draft](docs/legal/TERMS_OF_SERVICE_DRAFT.md)
- [Launch checklist](docs/LAUNCH_CHECKLIST.md)

## Brand direction

Warm ivory, forest green, charcoal and antique gold. Editorial typography, accessible contrast, calm layouts and a distinctly African storytelling identity. The interface should feel like a modern publishing house, not a cluttered control panel.

© Kukiriza Trust. Private project.
