# A Cosmic Promise — consultation enquiry setup

This branch adds the first real website workflow: consultation enquiries are submitted to a server-side Vercel function and stored in Supabase. It does not create a confirmed booking or collect payment.

## 1. Apply the database migration

In the Supabase project SQL Editor, open and run:

`supabase/migrations/202612270001_consultation_enquiries.sql`

The migration creates `public.consultation_enquiries`, enables RLS, and intentionally grants no browser/anonymous insert policy.

## 2. Configure Vercel environment variables

In the Vercel project settings, add:

- `SUPABASE_SERVICE_ROLE_KEY` — the project's service-role/secret key. Keep this server-side only; never prefix it with `NEXT_PUBLIC_` and never place it in browser code.
- `SUPABASE_URL` — optional if the existing `NEXT_PUBLIC_SUPABASE_URL` is already configured. The API accepts either URL variable.

Add the variables to the Production, Preview and Development environments as appropriate, then redeploy the branch/production deployment.

## 3. Test

Submit a consultation enquiry using a test name, email and phone number. Confirm that:

- the page shows a received message only after the API confirms success;
- a row appears in `consultation_enquiries` with status `new`;
- invalid input is rejected;
- no appointment or payment is represented as confirmed.

## Security notes

- The service-role key is used only inside `api/consultation-enquiry.js`.
- RLS remains enabled with no public table policies.
- The endpoint validates inputs and includes a honeypot field.
- Before public launch, add rate limiting / abuse protection, an admin-only enquiry view, a tested privacy policy, and email notifications.
- Do not enable payment or automatic booking confirmation until slot selection, availability locking, payment verification and cancellation rules are implemented.
