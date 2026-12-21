# MMS Studio — Integrations and social-network matrix

**Checked: 21 December 2026.** API features and provider plans change. This document is a starting capability map, not a guarantee that every feature is enabled for every account.

## Active connections observed during project setup

| App/service | Observed state | Intended MMS use |
|---|---|---|
| GitHub | Active | Private source repository, commits, issues and CI |
| Upload-Post | Active | First multi-network publishing adapter |
| Google Drive | Active | Optional file archive and exports |
| Notion | Active | Editorial wiki, research notes and operating procedures |
| Gmail | Active | Account alerts and user-approved email notifications |
| Google Sheets / Analytics | Not confirmed in the current connection inventory | Reporting/exports only after active authorization |
| Telegram / Airtable / Hugging Face | Not confirmed active in the current connection inventory | Optional future notification, CRM and AI connectors |
| Canva | Available as a connected ChatGPT tool surface | Design generation/editing workflow; separate MMS OAuth/API setup may be required |
| HeyGen / Higgsfield | Available as ChatGPT creative tool surfaces | Video, narration and AI media workflow; separate MMS API setup/consent may be required |
| Composio | Active hosted integration surface | Orchestrate supported connected apps for assisted workflows |

**Important:** ChatGPT's connected-app access is not automatically transferable to a separate MMS website. The hosted Composio connection IDs and credentials must not be copied into browser code. For MMS to make calls independently, configure its own provider OAuth or server-side API credentials under the relevant provider's terms.

## Social targets

Upload-Post's current reference documents video, photo and text publishing for a broad set of networks. Actual capabilities vary by format, plan, user account type, permissions and provider review.

| Network | Publishing adapter route | Extra considerations |
|---|---|---|
| YouTube | Upload-Post or YouTube Data API | Video uploads, metadata, playlists and analytics depend on YouTube quotas/scopes. |
| Instagram | Upload-Post or Meta Instagram API | Reels, photos, carousels and some interactions; account type, permissions and app review matter. |
| TikTok | Upload-Post or TikTok Content Posting API | Direct posting needs scopes and audit; unaudited direct posts are restricted to private viewing. Draft upload is a separate user-finished flow. |
| Facebook Pages | Upload-Post or Meta Graph API | Page selection and permissions; personal-profile publishing is not assumed. |
| LinkedIn | Upload-Post or LinkedIn APIs | Profile/organization access and approved products/permissions differ. Keep versioned API integrations current. |
| X | Upload-Post or X API | Access and usage may depend on provider plan and current API entitlement. |
| Threads | Upload-Post or Meta Threads API | Account authorization and media/content restrictions apply. |
| Pinterest | Upload-Post or Pinterest API | Pin and board scopes; business/creator authorization may be required. |
| Bluesky | Upload-Post or AT Protocol | App passwords/session handling and feature limits differ from OAuth networks. |
| Reddit | Provider-specific adapter only | Upload-Post's current API reference reports Reddit publishing unavailable (HTTP 503); do not enable until verified working through another approved provider. |
| Google Business Profile | Upload-Post or Google APIs | Location selection and business-profile permission required. |
| Discord | Webhook/bot integration | Channel-scoped permission; not an ordinary social-profile login. |
| Telegram | Bot integration | User must add/authorize a bot in the target chat/channel. |
| Mastodon | Instance-specific API adapter or Upload-Post | Instance/server-specific rules and OAuth. |
| WordPress | WordPress REST API or Upload-Post | Site-specific application password/OAuth; publishing to a site, not a social profile. |

Other possible channel adapters: Slack, Nostr, Lemmy, Dev.to, Hashnode, Twitch (read-only), WhatsApp Business and Messenger messaging. Messaging and posting are separate capabilities. WhatsApp Business is not a general social-post destination and has customer-service-window/template rules. Add channels only when the provider's official integration and user consent permit them.

## Provider interface

Implement adapters behind server-side functions:

- `listProfiles()`
- `listDestinations(platform)`
- `getCapabilities(platform, account)`
- `publishText(payload)`
- `publishPhotos(payload)`
- `publishVideo(payload)`
- `schedule(payload)`
- `getStatus(requestId)`
- `listScheduled()`
- `listMedia(platform, cursor)`
- `getAnalytics(platform, dateRange)`
- `listComments(platform, postId)`
- `replyToComment(platform, commentId, text)`
- `disconnect(platform, accountId)`

Every method returns structured support status, not silent best-effort behavior. Persist external IDs and idempotency keys.

## Upload-Post adapter notes

- API authentication is server-side using its API key; never put it in Vite environment variables exposed to the browser.
- Its API reference documents `POST /api/upload`, `POST /api/upload_photos`, `POST /api/upload_text`, status/history, scheduling, analytics, media, comments, and webhooks.
- Provider docs report Reddit upload/comment functionality unavailable at this check.
- The account connected in ChatGPT reported the default plan with 10 API calls remaining in its current monthly cycle and X entitlement disabled. Confirm actual plan limits in the provider dashboard before production use.
- User authorization, page/board selection and per-network permissions must still be respected.
- Use webhook signature verification (HMAC-SHA256), idempotency and status reconciliation.

## Official APIs worth retaining as direct adapters

- YouTube Data API and YouTube Analytics API.
- TikTok Login Kit, Display API and Content Posting API.
- Meta Instagram API / Graph API and Threads API.
- LinkedIn Posts API.
- X API.
- Pinterest API v5.
- Bluesky AT Protocol.

The provider adapter should support direct official APIs where an aggregator lacks a feature, costs too much or cannot satisfy policy requirements. Never scrape private pages or automate a browser to bypass API restrictions.

## Composio integration

Use Composio for supported automation across connected apps such as GitHub, Drive, Notion and Gmail, and for scheduled workflow orchestration where authorized. Treat it as an optional integration layer rather than a substitute for MMS's own account security. A separately hosted MMS deployment requires an approved Composio integration and its own user consent/token lifecycle; ChatGPT's private connector credentials are not exposed to MMS.
