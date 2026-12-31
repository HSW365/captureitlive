# CaptureItLive

A community platform connecting yoga instructors and students worldwide — built to network positive energy through shared practice.

## Stack
- React 18 + TypeScript + Vite (static build, hash-based routing for GitHub Pages)
- Tailwind CSS with a custom "sunrise energy" design system (coral, amber, teal, violet)
- HSW365 helper (`chat-relay/capture.js` in the HSW365MEDIA repo) for accounts, data and rules; `src/lib/hswdb.js` is its client
- TanStack Query for data fetching/caching

## Local development
```bash
npm install
npm run dev
```

## Deploy
Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and publishes to GitHub Pages automatically. Enable Pages in repo settings → Pages → Source: GitHub Actions.

## Database
The back end is `/capture` on the free HSW365 helper. Who can see or change what is set per table in `chat-relay/capture.js`.
