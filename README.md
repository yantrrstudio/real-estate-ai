# Real Estate AI Agent — Yantrr Studio

An independently implemented, n8n-based inquiry qualification and site-visit workflow, based on the publicly described architecture of Ai with Rajpalsinh's [tutorial](https://www.youtube.com/watch?v=GqZ_-C4UwwQ). No paid template, creator JSON or proprietary visual assets are included.

## Workflow architecture

1. **Inquiry webhook** — authenticated POST, validates name, E.164 contact and optional email. Cleans inbound lead data, checks normalized telephone against the CRM, and returns a duplicate acknowledgment without creating another record.
2. **Qualification** — 20 points each for numeric budget, location, property type, purchase timeline and explicit transaction intent. HOT (≥80), WARM (50–79), COLD (<50). When enabled, Ollama emits structured JSON and must agree with the auditable rubric, otherwise the deterministic fallback is used.
3. **Google Sheets CRM** — persists the lead and a review-first Outbox item. Recommendations are limited to available, matching entries in a manager-maintained Listings tab; never invent properties.
4. **Approved delivery** — separate protected dispatch workflow. Requires LIVE mode, a specific approved Outbox entry and WhatsApp consent. HOT entries further require explicit appointment consent and email; the workflow reads a dedicated Google Calendar, checks available office-hour slots for the next 14 days, creates an event and then sends a confirmation using Twilio. Warm/cold entries send the reviewed follow-up, and sent messages are recorded by provider ID.
5. **Safety** — both exported workflows are inactive on import. Intake never sends or books. Spreadsheet REVIEW mode and per-record approval are default. An ambiguous provider failure remains IN_PROGRESS; reconcile using Calendar and Twilio logs rather than blindly retrying. Calendar availability is a point-in-time check; serialize dispatch and use a dedicated calendar to avoid racing external bookings. Google Sheets duplicate checks are not a transactional uniqueness constraint; serialize submissions or move to a database for a high-concurrency production system.

## Setup (privately, not in this repository)

- Create a Google Sheets workbook with the tab schemas in `crm-schema.json`; configure its ID in the Google Sheets nodes. Assign a Google Sheets OAuth credential with access to only the intended workbook and set spreadsheet/timezone defaults.
- Configure Header Auth in n8n with a randomly generated key. Attach it to both Webhooks. The key belongs server-side; do not embed it in a public website or link. A site's backend can relay validated inquiries.
- Use a separate Calendar for site visits and configure Google Calendar OAuth. Set `calendar_id` in Settings; confirm office hours (IST, 09:00–18:00) and actual appointment practices.
- Configure Twilio in its n8n node, obtain a verified WhatsApp sender and set `twilio_from` in Settings. Use a sandbox with consented test recipients first. In production, use a compliant, approved WhatsApp template when sending outside the customer-service window; do not enable unrestricted outbound sends.
- For optional AI, provide an Ollama instance reachable privately by n8n. Verify the configured model; change the HTTP node URL and model only inside the private deployment. Turn on `ai_enabled` after validating the exact AI integration. The default qualification uses the deterministic rubric without external calls.
- Don't activate dispatch or switch to LIVE until the owner explicitly approves the exact operation with a consenting test contact and dedicated calendar. Never put credentials, webhook URLs from a deployed environment, real leads, or actual CRM IDs in source control.

## Sample test report

![Fictional qualification test report](docs/qualification-test-report.jpg)

See [the verification notes](docs/QA-RESULTS.md) for the tested n8n HTTP scenarios and independent CRM checks. This is a rendered test report, not a live dashboard.

## Test

Private regression checks passed for normalization, HOT/WARM/COLD, missing/invalid data, consent, empty listing recommendations and conflict-aware slots. Test scripts are retained privately and are not included in this repository. `python build.py` recreates credential-free workflow exports. Import each JSON from `workflows/` into n8n. All names, IDs and example records are fictional, and the spreadsheet ID is a placeholder.

## Production caveats

The tutorial's automatic messaging and visit booking are deliberately review-gated; WhatsApp credentials, dedicated Calendar OAuth, private Ollama availability, consent, and approved WhatsApp templates must be verified first. Duplicate submissions receive an API acknowledgment, not repeat WhatsApp messages. The portfolio is a showcase, not a representation that real bookings or notifications were sent.

## Private owner dashboard (Estate Intelligence)

Six-view read-only owner workspace: executive overview, searchable lead directory, follow-up review outbox, recorded appointments, property listings and count-based reports. Live CRM records remain private; no personal data, credentials or private deployment URLs are published. [Dashboard setup and tests](dashboard/README.md) · [Read-only dashboard API](docs/DASHBOARD-API.md).

![Estate Intelligence overview — fictional sample](docs/dashboard/overview.jpg)

[Lead directory](docs/dashboard/leads.jpg) · [Follow-up outbox](docs/dashboard/outbox.jpg) · [Appointments](docs/dashboard/appointments.jpg) · [Listings](docs/dashboard/listings.jpg) · [Reports](docs/dashboard/reports.jpg)

All six images are actual browser captures of explicitly opted-in fictional sample data after the visual polish pass, not live client metrics.

## Source inspection

Copyright © 2026 Yantrr Studio. All rights reserved. Public display permits reading and evaluating the implementation only. No license to reproduce, distribute, sell, adapt or deploy this source is granted; contact the owner for permission. Third-party software and references remain subject to their respective licenses.
