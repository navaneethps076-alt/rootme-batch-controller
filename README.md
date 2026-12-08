# ROOTME BATCH CONTROLLER

A local-time dashboard for the Rootme batch schedule.

## Schedule

- Batch A: 9:00 AM–12:00 PM
- Batch B: 12:00 PM–3:00 PM
- Batch C: 3:00 PM–6:00 PM

The dashboard includes a live clock, countdown, progress indicator, automatic batch changes, next-batch information, and a gentle three-note Web Audio tune. When enabled, the tune is scheduled for 10 seconds before each batch ends. The Test Tune button is enabled after notifications are enabled.

Notification playback is opt-in. The browser must remain open and active near the scheduled time; browsers may delay JavaScript timers while a tab or device is suspended. If a scheduled callback arrives more than 1.5 seconds late, it is skipped to avoid playing a late alert. A local storage marker prevents the same batch's tune from replaying after a refresh.

## Run locally

Install dependencies, then start the development server:

```bash
npm install
npm run dev
```

Open http://localhost:3000. Create a production build with `npm run build`, then serve it with `npm start`.

The original `Batch Time Controller (1).html` reference is retained in the project root.
