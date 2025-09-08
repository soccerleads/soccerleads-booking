
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const token = process.env.GHL_TOKEN;
    const calendarId = process.env.CALENDAR_ID;
    const tz = process.env.BUSINESS_TZ || "America/New_York";

    if (!token || !calendarId) {
      return res.status(500).json({ error: "Missing env vars GHL_TOKEN or CALENDAR_ID" });
    }

    const { parent, child, startIso } = req.body || {};
    if (!startIso) return res.status(400).json({ error: "Missing startIso" });
    if (!parent?.email && !parent?.phone) return res.status(400).json({ error: "Need email or phone" });

    const payload = {
      calendarId,
      startTime: startIso,
      timezone: tz,
      firstName: parent.firstName || "",
      lastName:  parent.lastName  || "",
      email:     parent.email     || "",
      phone:     parent.phone     || "",
      notes: `Athlete: ${child?.name || ""} | DOB: ${child?.dob || ""} | Gender: ${child?.gender || ""}`
    };

    const r = await fetch("https://services.leadconnectorhq.com/calendars/events/appointments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Version: "2021-07-28"
      },
      body: JSON.stringify(payload)
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: "booking failed", detail: data });

    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "server error" });
  }
}
