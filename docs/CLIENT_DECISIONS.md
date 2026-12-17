# Decisions the client needs to confirm

Each line is a sample value or an assumption already in the app. Approving it, or sending a replacement, is enough.

1. Solo plan is USD 49.00 a month, 1 seat, 1 branch, 14-day trial (`src/mocks/plans.ts`).
2. Studio plan is USD 99.00 a month, 5 seats, 1 branch, 14-day trial (`src/mocks/plans.ts`).
3. Multi-branch plan is USD 199.00 a month, 15 seats, 3 branches, 14-day trial (`src/mocks/plans.ts`).
4. Cancelling inside the notice window keeps a verified deposit and adds a USD 25.00 fee. The window is 48 hours (`src/schemas/entities.ts`, `src/mocks/cancellation-policy.ts`).
5. Passwords need at least 8 characters, one letter, and one digit (`src/schemas/auth.ts`).
6. Insurance records show a reminder when renewal is within 60 days (`src/features/insurance`).
7. Expense categories are Supplies, Rent, Utilities, Marketing, and Other (`src/features/expenses`).
8. An inquiry accepts up to 5 files, 10 MB each. A project reference image is also limited to 10 MB (`src/schemas/inquiry.ts`, `src/schemas/project.ts`).
9. A public booking hold lasts 10 minutes (`src/mocks/public-booking.ts`).
10. Harbor and Co. starts with dual control on. Northline Ink starts with it off. The settings screen does not edit the flag (`src/mocks/organizations.ts`).
11. The public studio page has no testimonials. The docs do not define the fields (`docs/BACKLOG.md`).
12. Marketing campaigns, segment builder, and review requests are not built. The docs name the module and do not define the screens (`docs/05-SRS.md` MKT).
13. Terms of use and the privacy notice are placeholder legal text (`/terms`, `/privacy`).
14. Google and Microsoft sign-in are not built (`docs/BACKLOG.md`).
15. A signed-out public visitor can book and inquire. The docs do not say whether an account is required first (`docs/BACKLOG.md`).
16. The calendar views are day, week, and agenda (`src/features/calendar`).
17. Invoices open as an HTML print preview. There is no PDF file (`src/features/invoices`).
18. An unknown public slug shows "Studio not found" inside the app. It does not return HTTP 404 (`docs/BACKLOG.md`).
19. Aftercare reminder delivery channels are not a settings control (`docs/BACKLOG.md`).
20. Missed check-in reminders are not sent (`docs/BACKLOG.md`).
21. Audit rows live in the browser. They are not a server audit trail (`docs/BACKLOG.md`).
22. Client export downloads JSON in the browser. It is not an expiring file (`src/features/clients`).
23. Dashboard utilization, revenue, and cancellation figures are sample numbers for the seeded week (`docs/BACKLOG.md`).
24. The interface is English (United States) only (`src/i18n`).
25. A client under 18 needs a guardian name on the form. Age checks are not a separate identity service (`docs/BACKLOG.md`).
