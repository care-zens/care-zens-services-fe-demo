# Carezens services

The website for `services.carezens.com`. It shows the six Carezens services, and each one opens as a clickable workflow with sample data. Nothing is booked, paid or sent, and no personal details are asked for.

| Address | What it is |
| --- | --- |
| `/` | All services |
| `/<service>` | One service: how it works, films, Why Carezens |
| `/<service>/launch` | Opens the workflow: choose a device and a role |

The services are `video-consultation`, `clinic-visit`, `doctor-home-visit`, `ambulance-booking`, `blood` and `medicines`. Carezens OS links to careos.carezens.com. Early access, contact and legal pages are on www.carezens.com.

## Start it

```
npm install
npm run dev
```

Before going live: `npm run build`, then `npm run types`.

## Where things are

- `services/<service>/page.ts`: the words of its page
- `services/<service>/workflow.tsx`: its screens, steps and sample data
- `services/shared`: what every service uses, such as the 3D scenes and the full-screen view
- `public/workflows/<service>`: its pictures and recorded films
- `public/films`: the animated films
- `scripts/capture-screens.mjs` and `scripts/record-workflows.mjs`: take the pictures and record the films again after a screen changes

## Go live on Vercel

1. Import this repository. Next.js is found automatically and no settings are needed.
2. Add the domain `services.carezens.com` to the project.
3. In the domain settings (Wix), add the CNAME record that Vercel shows.
