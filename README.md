# Temple India

Static React + Vite + TypeScript site (no server, no database).

```bash
npm install
npm run dev       # local dev server
npm run build     # outputs to dist/ (includes sitemap.xml and robots.txt)
npm run preview   # serve the production build locally
```

## Content

All content lives in `src/data/seed-data.ts` (destinations, tours, hotels, astrologers,
services) and is compiled into the bundle by `src/data/catalog.ts`. Only entries with
`status: "published"` appear on the site. Edit, commit and push to redeploy.

## Enquiries

There is no backend. The enquiry form shows a pre-filled WhatsApp message to the Temple
India number. To also receive enquiries by email, create a form endpoint (e.g. Formspree or
Web3Forms) and set `VITE_ENQUIRY_ENDPOINT` in the hosting environment variables.

## Deploying

Vercel: import the repo. `vercel.json` sets the Vite build and routes all paths to
`index.html`. Optionally set `VITE_SITE_URL` (default `https://www.templeindia.in`).
