# Read-only dashboard API

Import `workflows/03-dashboard-readonly.json` into n8n, connect a Google Sheets OAuth credential scoped to your private CRM workbook and set the placeholder workbook ID across all three read nodes. Configure a dedicated, randomly generated HTTP Header Auth credential with name `X-Real-Estate-Dashboard-Key`; never put this key in browser JavaScript or a repository. Activate only this read-only workflow, not the outbound workflows.

The GET webhook path is `yantrr-real-estate-dashboard`. Send requests via an authenticated server-side proxy. The workflow's CORS setting deliberately does not allow public browser cross-origin fetches. Responses carry `Cache-Control: private, no-store`. Authentication is required before querying data. The workflow reads only Leads, Outbox and Listings; no settings, credentials, write nodes, message sending, or booking are included. No execution bodies are saved.

The JSON contains `ok`, `generated_at`, summary objects `leads`, `outbox`, `listings`, and their minimized `records`. Records include necessary owner-only lead names, statuses, scores, property criteria, consent indicators and visit times; no contact phone/email, raw message content, provider IDs or calendar event IDs. Keep the response private and render fields as text only. Aggregates use constrained categories and group unrecognized labels as OTHER. No public exposure of live CRM records is authorized by this repository.

Eleven isolated fixture assertions passed verifying totals, record fields and privacy exclusions. Test scripts remain private.
