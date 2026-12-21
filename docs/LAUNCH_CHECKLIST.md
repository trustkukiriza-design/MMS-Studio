# MMS Studio — Launch checklist

## Before anyone can register
- [ ] Confirm Kukiriza Trust's legal operating entity, address and monitored support/privacy contact.
- [ ] Have Privacy Policy and Terms reviewed by qualified Ugandan counsel.
- [ ] Confirm age eligibility and guardian consent policy for users and connected networks.
- [ ] Set up Supabase development, staging and production projects with region and retention documented.
- [ ] Apply database migrations; run RLS tests for owner/admin/editor/analyst/viewer and cross-workspace isolation.
- [ ] Configure email sender, domain, SPF/DKIM/DMARC and email verification.
- [ ] Configure password recovery redirect and Google OAuth only if approved credentials are ready.
- [ ] Enable TOTP MFA for owner/admin accounts before production.
- [ ] Add production domain to auth redirect allow-list; force HTTPS and security headers.
- [ ] Verify policy-version acceptance records and account deletion/export process.

## Before connecting social accounts
- [ ] Register developer apps and submit the required platform reviews.
- [ ] Publish accurate app description, privacy URL, terms URL, deletion URL and support contact.
- [ ] Request minimum OAuth scopes and explain each one.
- [ ] Configure server-side secrets only; do not put provider keys in the browser.
- [ ] Confirm provider plan quotas and the account's connected destinations.
- [ ] Verify account disconnect/revocation and expired-token handling.
- [ ] Verify publish preview, human approval, idempotency and delivery-status tracking.
- [ ] Test each platform and content type independently; display unavailable features honestly.
- [ ] Test TikTok's audited/unaudited visibility rules and user-finished draft workflow.
- [ ] Verify webhook HMAC signatures, event replay protection and duplicate prevention.

## Before AI/video production
- [ ] Add terms for the creative providers and disclose content sent to them.
- [ ] Confirm image, music, stock-video, voice and font licences.
- [ ] Add source citations and cultural provenance workflow.
- [ ] Add user approval before generated assets are used in public posts.
- [ ] Add content-safety and rights review.

## Before launch to teams or clients
- [ ] Pen-test auth, password reset, OAuth callbacks, storage, webhooks and workspace isolation.
- [ ] Test backup restore and disaster recovery.
- [ ] Add rate limits, quotas, monitoring, incident handling and secret rotation.
- [ ] Add accessibility checks, keyboard support and responsive mobile testing.
- [ ] Add a status page, help guide and contact channel.
- [ ] Confirm finance/revenue data is labelled estimated, reported or settled.
- [ ] Keep payments disabled until adult legal operator and payment provider setup are reviewed and tested.
