# Client Dashboard — Product & Security Specification

## Purpose
Create a private customer area for A Cosmic Promise where clients can manage their own profiles, bookings and purchased reports.

## Core areas
1. Account registration, sign-in, sign-out and password reset.
2. Profile details and communication preferences.
3. Saved birth profiles, with edit/delete controls and birth-time confidence.
4. My reports: status, report version, generated date and secure download.
5. My consultations: requested, confirmed, completed, cancelled; booking details and reschedule/cancel request.
6. Payments and invoices: provider transaction reference and payment status only; never store card details.
7. Support/contact requests.
8. Privacy controls: data export request, account deletion request and consent history.

## Data ownership and authorization
- Every customer-owned row must be scoped to the authenticated user ID.
- Enforce authorization in the backend using reviewed Row Level Security policies; hiding UI elements is not security.
- Admin access must use a separate privileged role and audited server-side checks.
- Never expose service-role keys or secret API keys in browser code.
- Birth data and reports are personal information: collect only what is needed, explain purpose and retention, restrict access.
- Secure report downloads with short-lived signed URLs after server-side ownership checks.
- Do not expose sequential storage paths or public buckets for private reports.

## Booking workflow
- Client submits consultation request with preferred service, date/time window and timezone.
- Show “request received” until an operator confirms; do not imply a booking is confirmed before the backend says so.
- Cancellation/rescheduling policy must be visible before submission.
- Timezone must be explicit.

## Payments
- Use a trusted payment provider hosted checkout.
- Confirm payment from a verified server-side webhook, not a browser redirect.
- Record order ID, provider reference, amount, currency and status.
- Do not mark paid based only on client-side state.

## UX
- Mobile-first navigation: Overview, Birth Profiles, Reports, Consultations, Account.
- Clear empty states and status labels.
- Accessible forms and error messages.
- Show last updated timestamps and support route.
- Do not display sample personal data as real customer data.

## Release gates
- Audit RLS policies for every table and storage object.
- Test cross-account access denial.
- Test auth recovery and email redirect URLs.
- Verify signed URL expiry and ownership enforcement.
- Test booking state transitions and payment webhook verification.
- No production customer data until security tests pass.
