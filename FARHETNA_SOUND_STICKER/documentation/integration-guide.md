# FARHETNA Sound Sticker — Integration Guide

## 1. Live Platform Integration (Already Wired in FARHETNA)

Every published FARHETNA invitation at `/i/<slug>` automatically gets a dedicated Interactive Sound Sticker Experience at:

```text
https://farhetna.dataanalysistopfoods.workers.dev/s/<slug>
```

For personalized guest links, pass `?g=<invite_code>`:

```text
https://farhetna.dataanalysistopfoods.workers.dev/s/<slug>?g=<invite_code>
```

To point the sticker experience to any custom invitation URL, pass `?url=<encoded_url>`:

```text
https://farhetna.dataanalysistopfoods.workers.dev/s/demo?url=https%3A%2F%2Ffarhetna.dataanalysistopfoods.workers.dev%2Fi%2Fahmed-hasnaa
```

## 2. Standalone Web Experience (`web-experience/source-code/index.html`)

To deploy the standalone page independently:

1. Copy `web-experience/source-code/` along with `assets/wedding-sticker.webp` and `assets/audio/congratulations.mp3` + `.wav`.
2. Set `INVITATION_URL` in `index.html` (or pass `?url=...` in the query string).
3. Host on any static HTTPS host (Cloudflare Pages, Workers, Vercel, or Netlify).

## 3. Sharing Flow for Clients

1. Send the **WhatsApp Sticker** (`whatsapp/static-sticker.webp` or `whatsapp/animated-sticker.webp`) in the chat for instant visual delight.
2. Send the **Interactive Sound Sticker Link** with the message in `whatsapp/sharing-message.txt`.
3. Optionally share `assets/wedding-teaser.mp4` on WhatsApp Status / Instagram Stories.
