# Uganda data-protection launch checklist for MMS Studio

**Prepared:** 21 December 2026. This is a product checklist, not a legal opinion.

## Why it matters

Uganda's Data Protection and Privacy Act, Chapter 97 (latest consolidated version shown by ULII as at 31 December 2023) regulates collection and processing of personal information and sets obligations for data collectors, processors and controllers. The Act addresses consent, collection for specific purposes, information to be given before collection, data minimization, retention, children's data, and processing outside Uganda. The Personal Data Protection Office (PDPO) publishes current services and registration information.

Official references:
- [Data Protection and Privacy Act, Chapter 97 — ULII](https://ulii.org/en/akn/ug/act/2019/9/eng@2023-12-31)
- [Personal Data Protection Office — Uganda](https://pdpo.go.ug/)
- [PDPO services and registration portal](https://pdpo.go.ug/services/)
- [PDPO information and resources](https://pdpo.go.ug/information-center/resources)

## Actions before production

1. Identify the actual legal operator of MMS Studio, its physical/contact address, privacy contact and responsible officer. Confirm whether Kukiriza Trust is a data controller, processor or both for each activity.
2. Ask Ugandan counsel and the PDPO to confirm whether registration is required for Kukiriza Trust's planned activities, whether any exemption applies, and whether a data protection officer must be designated. Do not assume that operating as a small creator project removes the requirement.
3. Complete the Privacy Policy with actual data categories, purposes, recipients/processors, retention periods, rights request process, security contact, transfer locations and complaint route.
4. Map every provider that receives user data: Supabase, email, social publisher, Google services, creative AI/video tools and any Composio workflows. Identify hosting/support locations and review international-transfer requirements before activation.
5. Document the legal basis for each purpose and ensure consent or another lawful basis is recorded accurately. A simple checkbox must not be presented as the only legal basis for every type of processing.
6. Implement a tested way to access, correct, export and delete user information, including connected-account metadata, comments, uploaded media, backups and logs subject to lawful retention.
7. Apply age-appropriate onboarding and review the rules for children's data with counsel. Do not permit a user to bypass local law or a platform's own minimum-age rules.
8. Test security and breach response: access controls, workspace isolation, MFA, encryption, incident logging, provider revocation, notification responsibilities and backup restore.
9. Keep all legal policy drafts unpublished until reviewed and approved. Store a version number and an effective date for every final notice and obtain new acknowledgement where legally required.

## Scope notes

This project is designed to support multiple countries and third-party social networks. That may introduce other legal duties depending on users, hosting locations, providers and the operator's activities. This checklist is not a substitute for an applicability assessment by qualified counsel.
