
# SoccerLeads Booking (Starter)

This is a tiny API you can deploy on **Vercel** to power your "DOB → pick session time → book" flow while keeping GoHighLevel (LeadConnector) as the source of truth.

It exposes two endpoints:

- `GET /api/availability` — returns free slots for your calendar (filters out times inside your minimum lead time).  
- `POST /api/book` — creates the appointment in your calendar.

## Environment Variables (set in Vercel → Project Settings → Environment Variables)

- `GHL_TOKEN` — Your **Location API Key** from the target sub-account in HighLevel (Settings → Business Profile).  
- `CALENDAR_ID` — The calendar ID in HighLevel (e.g., `gTZYbw6k7eKBbMlu8DSp`).  
- `BUSINESS_TZ` — Your business timezone (e.g., `America/New_York`).  
- `MIN_LEAD_MINUTES` — Minimum scheduling notice in minutes (e.g., `120`).

> Do **not** commit your `.env` files to Git. Set them in Vercel UI.

## Local test (optional)

Vercel deploys from Git. You don't need to run locally, but if you want:

1. Create `.env.local` in the project root with the vars above.
2. Use `vercel dev` (requires the Vercel CLI) to run locally.

## Files

- `api/availability.js` — serverless function that calls LeadConnector `free-slots` and returns filtered slots.
- `api/book.js` — serverless function that calls LeadConnector `calendars/events/appointments` to book.
- `package.json` — minimal Node config.

---

## Front-end usage

On your landing page, after the parent fills Name/Email/Phone + Kid Name + DOB:

1. Call `GET https://YOUR-VERCEL-DOMAIN/api/availability` to fetch real-time slots.
2. Fill a dropdown with labels like "September 8, 5:00 PM" using the returned ISO datetimes.
3. On submit, call `POST https://YOUR-VERCEL-DOMAIN/api/book` with:
   ```json
   {
     "parent": {"firstName":"", "lastName":"", "email":"", "phone":""},
     "child": {"name":"", "dob":"", "gender":""},
     "startIso":"2025-09-08T22:00:00.000Z"
   }
   ```
4. If you get `{ "ok": true }`, redirect the browser to your Thank You page.

