# FARHETNA Sound Sticker — Web Experience

This folder contains the standalone, zero-dependency, mobile-first Arabic RTL interactive sound sticker page (`source-code/index.html`).

The same experience is also natively integrated into the live FARHETNA TanStack Start SSR application at:

- Route: `src/routes/s.$slug.tsx`
- Live Demo URL: `https://farhetna.dataanalysistopfoods.workers.dev/s/demo`
- Per-Event URL: `https://farhetna.dataanalysistopfoods.workers.dev/s/<slug>`

## Features

- Entire 3D wedding sticker acts as the sound trigger (no tiny play icon required).
- Prevents overlapping audio playback on rapid taps.
- Real-time animated golden sound-wave bar + accessible Replay and Mute controls.
- Configurable invitation CTA button (`افتح كارت الدعوة 💌`) via `?url=` or event slug.
- Respects mobile browser autoplay restrictions (audio starts strictly on real user gesture).
