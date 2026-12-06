const SUPABASE_URL = "https://bjrvcnkjeplqwitznqpk.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_mQ1Awgg3fdvdK832XFQPVw_Hr4rULYy";
const ALLOWED_ORIGIN = "https://robux-lab-five.vercel.app";
const MAX_BODY_BYTES = 6000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const buckets = new Map();

function limited(ip) {
  const now = Date.now();
  const recent = (buckets.get(ip) || []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) { buckets.set(ip, recent); return true; }
  recent.push(now);
  buckets.set(ip, recent);
  if (buckets.size > 1000) {
    for (const [key, values] of buckets) {
      if (!values.some((stamp) => now - stamp < WINDOW_MS)) buckets.delete(key);
    }
  }
  return false;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Vary", "Origin");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed." }); }
  if (req.headers.origin !== ALLOWED_ORIGIN) return res.status(403).json({ error: "Request origin not allowed." });
  if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json")) return res.status(415).json({ error: "Send this request as JSON." });
  if (Number(req.headers["content-length"] || 0) > MAX_BODY_BYTES) return res.status(413).json({ error: "Request is too large." });
  let body = req.body;
  if (typeof body === "string" || Buffer.isBuffer(body)) {
    const raw = Buffer.isBuffer(body) ? body.toString("utf8") : body;
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) return res.status(413).json({ error: "Request is too large." });
    try { body = JSON.parse(raw); } catch { return res.status(400).json({ error: "Invalid JSON request." }); }
  } else if (body && typeof body === "object" && Buffer.byteLength(JSON.stringify(body), "utf8") > MAX_BODY_BYTES) {
    return res.status(413).json({ error: "Request is too large." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return res.status(400).json({ error: "Invalid request body." });
  if (String(body.company || "").trim()) return res.status(200).json({ ok: true });

  const payload = {
    name: typeof body.name === "string" ? body.name.trim() : "",
    email: typeof body.email === "string" ? body.email.trim().toLowerCase() : "",
    subject: typeof body.subject === "string" ? body.subject.trim() : "",
    message: typeof body.message === "string" ? body.message.trim() : ""
  };
  if (payload.name.length < 1 || payload.name.length > 80 ||
      payload.email.length < 3 || payload.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) ||
      payload.subject.length < 1 || payload.subject.length > 120 ||
      payload.message.length < 5 || payload.message.length > 4000) {
    return res.status(400).json({ error: "Please check your name, email, subject, and message." });
  }

  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",").map((part) => part.trim()).filter(Boolean);
  const ip = String(req.headers["x-real-ip"] || forwarded[forwarded.length - 1] || "unknown").slice(0, 80);
  if (limited(ip)) {
    res.setHeader("Retry-After", "600");
    return res.status(429).json({ error: "Too many messages. Please wait before trying again." });
  }
  try {
    const upstream = await fetch(SUPABASE_URL + "/rest/v1/contact_messages", {
      method: "POST",
      headers: { apikey: SUPABASE_PUBLIC_KEY, Authorization: "Bearer " + SUPABASE_PUBLIC_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000)
    });
    if (!upstream.ok) {
      const detail = await upstream.json().catch(() => ({}));
      console.error("Contact submission failed with status", upstream.status);
      if (detail.code === "P0001") {
        res.setHeader("Retry-After", "900");
        return res.status(429).json({ error: "Too many messages from this email. Please try again later." });
      }
      return res.status(503).json({ error: "Could not send your message. Please try again later." });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Contact API failed:", error?.name || "UnknownError");
    return res.status(504).json({ error: "The contact service is temporarily unavailable." });
  }
};
