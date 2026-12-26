# Astrologer Admin Console — Specification

## Purpose
Private operational workspace for the founder/authorised astrologer. This console is not a public customer page.

## Sections
1. Overview: new enquiries, pending consultation requests, reports in progress, completed reports and payment status.
2. Customers: search and view only authorised customer records; customer data access must be audited.
3. Birth profiles: view consented birth profiles and input completeness; do not expose unnecessary personal data in list views.
4. Report studio: create report jobs, inspect calculation provenance, approve, regenerate/version and deliver completed reports.
5. Consultations: review requests, confirm/reschedule/cancel, set meeting details and record completion.
6. Payments: view provider transaction references, verified status, amount and currency; no card data.
7. Services & pricing: manage service descriptions, duration, price, currency and availability.
8. Content: manage FAQ and educational articles with draft/published states.
9. Audit & security: access log, role changes, failed access events and data export/deletion requests.

## Roles
- Owner/admin: full operational access, with MFA.
- Astrologer/editor: access to assigned consultations and report creation.
- Support: limited customer communication and booking status; no raw birth-data access unless explicitly required.
- Read-only reviewer: no mutations.
- Role checks must be server-side; never rely on hidden buttons.

## Security requirements
- Admin routes protected by server-side authentication and role checks.
- Supabase service-role key stays server-side and is never shipped to browser.
- RLS policies and storage policies must be audited for every table and object.
- Log sensitive reads, exports, report access and role changes.
- Require MFA for privileged roles where supported.
- Apply least privilege and separate customer-facing from admin API operations.
- No real customer data in prototype fixtures.
- Payment state comes only from verified provider webhook records.

## Workflow requirements
- Enquiry → consultation requested → confirmed → completed/cancelled.
- Report requested → calculation pending → validation pending → approved → delivered.
- Every transition records actor, timestamp and reason.
- Admin can never mark a payment paid from a manual browser toggle; reconcile against provider evidence.
- Report regeneration creates a new version and retains an audit trail.

## UX
- Mobile-first responsive shell, with clear status labels and empty states.
- Quick filters for pending, due and completed work.
- Confirmation for destructive actions.
- No bulk export by default.
- Show timezone for all appointment timestamps.
- Error states must not leak secrets or customer data.

## Release gates
- Test role separation and direct API access.
- Test cross-customer access denial.
- Verify audit logs for sensitive reads and mutations.
- Review RLS and storage policies.
- Verify payment webhook provenance.
- Do not enable production admin access until security review is complete.
