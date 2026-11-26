# Kent Travel Hub — fresh front-end draft

A fresh, multi-page travel portal concept built with plain HTML, CSS, and JavaScript. Each screen is an independent HTML file; navigation, styling, and small demo interactions are shared.

## Open in VS Code

Open this folder in VS Code and open `index.html` in a browser. The Live Server extension is optional; there is no build step or dependency install.

## Pages

- `index.html` — travel overview
- `new-request.html` — domestic/international request form
- `my-requests.html` — searchable request register
- `calendar.html` — role-based approved/confirmed trip calendar with employee, destination, project, date, status, and overlap views
- `request-detail.html` — request summary and timeline
- `approvals.html` — reviewer queue preview
- `travel-admin.html` — operations queue and international checklist
- `reconciliation.html` — expense and forex closeout
- `reports.html` — filters, summaries, register, CSV export
- `notifications.html` — in-app update list
- `menu-samples.html` — side navigation, grouped sidebar, top navigation, and mobile bar comparisons

## Front-end boundary

All records are sample data. Form actions are previews and no information is persisted, transmitted, approved, booked, or emailed. Sensitive passport/ID numbers are not collected in this draft. Supplied reference documents describe process evidence; their rules are not automatically adopted as company policy. Approval routes, deadlines, country rules, privacy fields, and booking gates need company confirmation before backend implementation.

The attached Kent logo with a white background is in `assets/kent-logo.png`. Shared Kent colors are defined at the top of `styles.css`. The home dashboard includes a monthly request trend, destination bars, and a domestic/international breakdown.
