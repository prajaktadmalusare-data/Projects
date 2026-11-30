# Kent Travel Hub — fresh front-end draft

A fresh, multi-page travel portal concept built with plain HTML, CSS, and JavaScript. Each screen is an independent HTML file; navigation, styling, and small demo interactions are shared.

## Open in VS Code

Open this folder in VS Code and open `index.html` in a browser. The Live Server extension is optional; there is no build step or dependency install.

## Pages

- `index.html` — travel overview
- `new-request.html` — domestic/international request form
- `my-requests.html` — searchable request register
- `my-bookings.html` — employee read-only booking and travel arrangement status for a selected request
- `calendar.html` — role-based approved/confirmed trip calendar with employee, destination, project, date, status, and overlap views
- `request-detail.html` — request summary and timeline
- `approvals.html` — unfiltered admin overview plus assigned PM and FM line-item queues
- `approval-review.html` — full line-item review with sequential PM then FM approval and approve/reject actions
- `travel-admin.html` — operations queue and international checklist
- `booking-arrangements.html` — request-specific flight, hotel, advance, visa, forex, insurance, and ground transport tracker with readiness summary
- `user-access.html` — simple people directory with session-only assignment/removal of elevated roles; Employee is the default role
- `reconciliation.html` — expense and forex closeout
- `reports.html` — filters, summaries, register, CSV export
- `notifications.html` — in-app update list
- `menu-samples.html` — side navigation, grouped sidebar, top navigation, and mobile bar comparisons

## Front-end boundary

All records are sample data. Form actions are previews and no information is transmitted, approved, booked, or emailed. Booking arrangement edits and approval decisions are saved to local browser storage for this demo. The approval view simulates assigned approvers; it does not authenticate users or enforce row-level access. The user access screen shows Employee as the default role for everyone; elevated role assignments can be added or removed only for the current browser session. Implement the confirmed approval route, identity mapping, and authorization in backend APIs before using live employee data. Sensitive passport/ID numbers are not collected in this draft. Supplied reference documents describe process evidence; their rules are not automatically adopted as company policy. Approval routes, deadlines, country rules, privacy fields, and booking gates need company confirmation before backend implementation.

The attached Kent logo with a white background is in `assets/kent-logo.png`. Shared Kent colors are defined at the top of `styles.css`. The home dashboard includes a monthly request trend, destination bars, and a domestic/international breakdown.
