NB DIGITAL HUB ONLINE AI CYBER CAFE — STARTER v1
================================================

WHAT THIS PACKAGE IS
- Responsive web app for Windows PC, Android and iPhone browsers.
- Can be installed as a PWA from a supported browser.
- Includes customer jobs, online-form work register, printing-center jobs,
  status tracking (Pending / Processing / Completed / Delivered), cashbook,
  JSON backup and an AI assistant endpoint.
- Includes Supabase cloud database/auth starter and a Netlify serverless AI proxy.

IMPORTANT: THIS IS A DEPLOYABLE STARTER, NOT A LIVE HOSTED WEBSITE YET.
You must create the free accounts and add your own project keys. We cannot create
accounts or deploy into your hosting account without your access/approval.

FREE-START DEPLOYMENT
1. Create a Supabase account/project: https://supabase.com
2. In Supabase -> SQL Editor, run schema.sql.
3. Copy Project URL and anon/public key into config.js.
   Never use the Supabase service_role key in the browser.
4. Create a Netlify account: https://www.netlify.com
5. Upload this extracted project folder to a GitHub repository, then import that
   repository in Netlify (recommended), or use Netlify manual deploy.
6. In Netlify -> Site configuration -> Environment variables, add:
   AI_API_URL = your AI provider's OpenAI-compatible chat-completions endpoint
   AI_API_KEY = your private provider API key
   AI_MODEL = model name supported by your provider
   The AI provider may charge or impose usage limits; check its current pricing.
7. Redeploy after setting environment variables.
8. Open the Netlify site URL on PC and phone. Use the same Supabase account.

CLOUD DATABASE
- Supabase Auth uses email/password.
- cafe_records table is protected by Row Level Security so users see only their
  own rows. For a shared shop account, use the same login on the shop devices.
- This starter stores records as JSON payloads.

CURRENT LIMITATIONS
- Demo Mode stores data only in the current browser/device. It does not sync.
- Cloud mode requires Supabase configuration and SQL setup.
- AI needs a compatible provider URL, API key and model. API key is server-side
  in Netlify environment variables, not in the browser.
- Official portals are not auto-filled or submitted. The form section tracks jobs.
- Aadhaar/PAN/Voter records are service categories only. Do not store full ID
  numbers, OTPs, passwords, scans or unnecessary sensitive data.
- PDF merge/split/compress, true AI background removal, OCR, payment gateway,
  WhatsApp sending and direct Canon printer control are not yet implemented.
- Printing uses the browser print dialog; Canon G2012 needs its Windows driver.
- Use HTTPS (Netlify provides it) for camera and PWA features.

LOCAL PREVIEW
Open index.html in a browser. Demo Mode works without cloud setup. AI and cloud
login will remain inactive until configured.
