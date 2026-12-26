# Estate Intelligence — Owner Dashboard

Private, read-only owner dashboard for the n8n real estate inquiry workflows. A separate, restricted server API aggregates Leads, Outbox, and Listings. The frontend includes an executive overview, a searchable/filterable lead directory and record details, follow-up review queue, appointment status/dates, property listings, and count-based reports. No contact details, raw messages, provider IDs, or settings are returned by the API.

## Local preview and tests

Use Node 20+.

```sh
npm run build
npm run dev
```

This local preview intentionally loads an empty fixture, never the actual CRM. Select **View sample** to see the clearly labelled, fictional sample data, and **Return to live** to clear it. Regression test scripts and the browser fixture harness are retained privately, not published in this repository.

## Deployment boundary

The server is an owner-private ChatGPT Sites Worker. The platform must enforce owner-only access and supply a verified `oai-authenticated-user-id` request header. **Never deploy this as a public endpoint or trust identity headers sent directly by an untrusted caller**. If porting elsewhere, replace that check with your trusted server-side authentication and authorization mechanism.

Import the sanitized, inactive dashboard workflow from ../workflows/03-dashboard-readonly.json. Configure Sheets access and a dedicated Header Auth credential, and activate only the read-only API after verification. Set both Worker runtime secrets in your hosting service:

- ESTATE_DASHBOARD_URL: private HTTPS n8n read-only endpoint.
- ESTATE_DASHBOARD_KEY: scoped header key, sent only server-to-server.

No live deployment identifier, private URL, key, or member records is included. Keep those values outside source control. The Worker refuses unauthenticated data reads, rejects writes, validates/sanitizes the response, and disables caching; no browser credentials or private upstream URLs are embedded in the frontend.

## Verification

17 local authorization/proxy/privacy checks passed. The private upstream accepted the scoped key and returned live CRM data; missing/incorrect key was rejected. The same Worker code, tested locally with a fixture identity and securely supplied runtime secret, fetched the actual upstream HTTP 200 without caching. The deployed site was verified owner-private; the cloud browser did not have the owner's authenticated ChatGPT session.

Browser fixture QA: all six views, sample/empty switching, search, filtering, record modal, appointment date interpretation, listings availability and count-based reporting. All six views passed at eight simulated viewports (48 combinations), with no document horizontal overflow and contained table scrolling: 375×812, 390×844, 844×390, 768×1024, 1024×768, 1440×900, 1920×1080, and 3840×2160; lead search, modal open/close, queued-review filter and available-listings filter also passed at every size. Separate keyboard Enter/Escape and fixture sample reset passed. These are browser simulations, not physical-device tests.

Appointment booking rate uses recorded booked status divided by recorded leads, not a conversion-to-sale claim. No revenue inference is made. No actual messaging, appointments, or bookings were initiated from this dashboard. The dispatch workflow remains separately review-gated.

## Visual craft pass

The existing product and functionality are preserved. The quiet navigation, forest-green accent, ledger-style KPI rail, consistent typography/spacing and data-led charts were refined with an Unslop craft pass. Unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). No external images or visual assets were added.

## Actual interface screenshots

The screenshots under ../docs/dashboard/ are real browser captures from the fictional sample mode, with a visible sample-data notice. They do not represent actual clients, properties, payments or bookings.

See the root LICENSE for inspection-only terms.
