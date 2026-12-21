# MMS Studio — Connected plugin and tool catalogue

**Inventory checked:** 21 December 2026. Status below describes the ChatGPT/Composio connection state observed during setup. It does **not** mean a separate, deployed MMS website can use the same account credentials.

## Active hosted connections observed

| App / toolkit | Observed state | Planned MMS use | External MMS requirement |
|---|---|---|---|
| GitHub | Active | Source control, issues, commits, CI | GitHub App/OAuth authorization if MMS needs user-level GitHub access |
| Upload-Post | Active; API token valid | Social account profiles, authorization links, publishing and scheduling | Store the Upload-Post API key in Supabase Edge Function secrets; authorize each social account again through MMS |
| Google Drive | Active | Optional asset archive and exports | Google OAuth / Drive API scopes for the deployed MMS app |
| Google Super App | Active unified Google connection | Potential Gmail, Calendar, Sheets, Analytics and other Google workflows | Discover/authorize the specific Google service scopes and actions in the deployed MMS app |
| Notion | Active | Research wiki, editorial calendar notes and operating procedures | Notion OAuth integration and user-selected pages/databases |
| Gmail | Active | Account alerts, user-approved email workflows and support notifications | Google OAuth/Gmail API scopes and consent |
| Supabase Management API | Active connection | Project administration and backend management | A dedicated active MMS Supabase project; the project previously observed on this account was INACTIVE and has not been restored or modified |

## Creative tools available in ChatGPT

| Tool surface | Observed availability | MMS use case | Separate app requirement |
|---|---|---|---|
| Canva | Available | Brand kit, posters, thumbnails, social graphics, editable campaign designs | Canva API/OAuth app configuration and user consent for the deployed MMS site |
| HeyGen | Available | AI narration, avatar/video generation, translation and clipping | HeyGen API key, account permissions and any applicable credits/plan |
| Higgsfield | Available | AI images/video and production assets | Higgsfield API credentials/plan where external API integration is enabled |
| Composio | Hosted orchestration tool available | Connect supported work apps and automate approved multi-step workflows | A separately authorized Composio app integration for MMS; ChatGPT's private connector session is not transferable |

## Not confirmed active in latest connection inventory

| App | Planned role | Next requirement |
|---|---|---|
| Telegram | Channel/bot notifications and community publishing where supported | Create/authorize a bot and select approved channels; follow Telegram bot rules |
| Airtable | Creator/partner CRM and campaign operations | Authorize Airtable and select a base/table |
| Hugging Face | Optional hosted model inference and model registry workflows | Select a specific model/provider, review data handling and configure a server-side token if needed |

Google Sheets and Google Analytics may be reachable through the active Google Super App connection, but the exact action set and scopes were not individually validated in this inventory. Do not display them as fully configured MMS features until those actions have been discovered, authorized and tested.

## Integration rule

The Composio connections visible inside ChatGPT are private connections between ChatGPT and the user's apps. They are not copied into this GitHub repository and are not exposed to an independently hosted MMS website. MMS must obtain its own authorization, store tokens safely on the backend, show the scopes it asks for and support disconnection/revocation.

## Suggested integration tiers

1. **Core operational:** Supabase Auth/Database/Storage, Upload-Post, Google Drive, Gmail and GitHub CI.
2. **Editorial workflow:** Notion, Google Sheets, Google Analytics and Airtable.
3. **Creative production:** Canva, HeyGen, Higgsfield and optionally Hugging Face.
4. **Notifications and automation:** Composio, Telegram and email.

Before enabling any integration, verify its current API plan, minimum-age rules, user consent, data retention, regional processing and platform terms.
