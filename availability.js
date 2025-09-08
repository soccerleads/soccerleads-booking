
export default async function handler(req, res) {
  try {
    const token = process.env.GHL_TOKEN;
    const calendarId = process.env.CALENDAR_ID;
    const tz = process.env.BUSINESS_TZ || "America/New_York";
    const minLeadMin = Number(process.env.MIN_LEAD_MINUTES || 120);

    if (!token || !calendarId) {
      return res.status(500).json({ error: "Missing env vars GHL_TOKEN or CALENDAR_ID" });
    }

    // Default window: next 14 days
    const from = (req.query.from || new Date().toISOString().slice(0,10));
    const toDate = req.query.to
      ? new Date(req.query.to)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const to = toDate.toISOString().slice(0,10);

    const url = `https://services.leadconnectorhq.com/calendars/${encodeURIComponent(calendarId)}/free-slots?startDate=${from}&endDate=${to}&timezone=${encodeURIComponent(tz)}`;

    const r = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Version: "2021-07-28" }
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: "free-slots failed", detail: data });

    const now = Date.now();
    const days = (data.days || data.data || []).map(d => ({
      date: d.date,
      slots: (d.slots || []).map(s => (typeof s === "string" ? s : s.start))
             .filter(iso => (new Date(iso).getTime() - now) / 60000 >= minLeadMin)
    })).filter(d => d.slots.length);

    res.status(200).json({ tz, days });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "server error" });
  }
}
