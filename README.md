# ORBIT AI 2.0

A dark, responsive space-intelligence dashboard starter built with React, TypeScript and Vite.

## Included in this first milestone
- Responsive command-centre interface with satellite, mission and sky sections.
- NASA Astronomy Picture of the Day (APOD) and Near-Earth Object (NEO) public API integration using NASA's shared demo key.
- Browser notification permission test.
- PWA manifest and a small offline app-shell service worker.
- Clearly labelled sample satellite catalogue (not live telemetry).

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local URL printed by Vite.

## Build
Run `npm run build`. Production files are generated in `dist/`.

## NASA API note
The app currently uses NASA's public `DEMO_KEY`, which has strict shared rate limits. For reliable use, obtain your own NASA API key and later proxy it through the backend. Never commit private API keys to this repository.

## Deployment
This frontend can be deployed as a static site on Cloudflare Pages after a successful build. Backend monitoring, persistent user subscriptions, scheduled alerts, verified mission feeds, live satellite orbit propagation and the interactive Three.js globe are follow-on milestones; they are not active in this starter yet.

## Accuracy note
Satellite entries are sample catalogue data, not current positions or spacecraft telemetry. NEO classifications are informational and this project is not an emergency warning system. Always check the originating space agency for operational information.

## Planned architecture
- Frontend: React + TypeScript + Vite
- Hosting/API: Cloudflare Pages + Workers
- Database/scheduled jobs: Cloudflare D1 + Cron Triggers
- 3D visualization: Three.js
- AI: optional OpenAI API integration plus an optional browser-local open-source model when supported by the user's device

## Security
Do not put API secrets in frontend source files or commit them to Git. Use Cloudflare Worker secrets for server-side credentials.