// Vercel serverless endpoint for A Cosmic Promise consultation enquiries.
// Required Vercel environment variables:
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (server-side only).
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  // Honeypot field: bots often fill hidden fields; silently accept without storing.
  if (typeof body.website === "string" && body.website.trim()) {
    return res.status(200).json({ ok: true });
  }

  const clean = (value, max) => String(value ?? "").trim().slice(0, max);
  const name = clean(body.name, 120);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 30);
  const country = clean(body.country, 100);
  const service = clean(body.service, 80);
  const mode = clean(body.mode, 40);
  const preferredDate = clean(body.preferredDate, 10);
  const preferredTime = clean(body.preferredTime, 5);
  const question = clean(body.question, 2000);
  const consent = body.privacyConsent === true;

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      phone.replace(/\D/g, "").length < 7 || !service || !mode || !consent) {
    return res.status(400).json({ error: "Please check your details and accept the privacy notice." });
  }
  if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
    return res.status(400).json({ error: "Please choose a valid preferred date." });
  }
  if (preferredTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(preferredTime)) {
    return res.status(400).json({ error: "Please choose a valid preferred time." });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({ error: "Enquiry service is not configured yet. Please contact us through Instagram." });
  }

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/consultation_enquiries`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        name, email, phone, country: country || null, service, mode,
        preferred_date: preferredDate || null,
        preferred_time: preferredTime || null,
        question: question || null,
        privacy_consent: consent
      })
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Supabase enquiry insert failed:", response.status, detail.slice(0, 500));
      return res.status(502).json({ error: "We couldn't save your enquiry right now. Please try again shortly." });
    }
    return res.status(201).json({ ok: true, message: "Your consultation enquiry has been received." });
  } catch (error) {
    console.error("Consultation enquiry error:", error);
    return res.status(500).json({ error: "Something went wrong. Please try again shortly." });
  }
}
