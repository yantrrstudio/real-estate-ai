# Verification — fictional fixtures only

## n8n intake and Google Sheets

The protected intake workflow was temporarily activated in a private test environment against a separate Google Sheets CRM in REVIEW mode. After the test it was deactivated. A connector readback independently corroborated the writes.

| Test | Expected | Observed |
|---|---|---|
| Missing API header | Rejected | HTTP 403 |
| Invalid phone | Validation error | HTTP 400 |
| Complete inquiry | HOT / 100 | HTTP 200, HOT / 100 |
| Repeat same normalized phone | Existing lead, no second write | HTTP 200, duplicate=true |
| Partial inquiry | WARM / 60 | HTTP 200, WARM / 60 |
| Requirements absent | COLD / 0 | HTTP 200, COLD / 0 |
| CRM readback | 3 distinct lead records, 3 outbox records | 3 + 3, all approval NO |
| No contact consent | No WhatsApp dispatch | 2 NO_WHATSAPP_CONSENT, 1 QUEUED_REVIEW |

The fictional test rows were cleared after verification. No actual member/customer/lead data was used, and no messages or calendar events were created.

## Local regression

- 10 normalization, qualification, recommendations and conflict-aware slot assertions passed.
- 7 dispatch-gate assertions passed (REVIEW, approval, WhatsApp/site visit consent, in-progress replay block, existing event block, approved LIVE case).
- All 57 production node definitions, Code node JavaScript and workflow graph references verified.
- Both workflows saved inactive.

## Not tested end-to-end

- Live Ollama model (the tested scoring source was deterministic RULES)
- Google Calendar event creation or email invitation
- Twilio WhatsApp dispatch (requires credentials, approved sender/template and consenting test recipient)

The screenshot `qualification-test-report.jpg` is from a purpose-built display-only report of the fictional test fixtures, not a screenshot of the private CRM or a live dashboard.
