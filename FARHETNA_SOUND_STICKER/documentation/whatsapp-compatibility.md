# FARHETNA Sound Sticker — WhatsApp Compatibility Guide

## Critical Platform Limitation (Verified)

A native WhatsApp sticker (`.webp`) is a **visual-only message**:

- Tapping a native WhatsApp sticker inside a WhatsApp chat opens WhatsApp's sticker info / "Add to Favorites" sheet.
- WhatsApp **does not allow** native stickers to embed audio or open external URLs when tapped.
- Any product claiming a standard WhatsApp `.webp` sticker plays sound or opens a URL directly inside WhatsApp chat is inaccurate.

## FARHETNA Dual-Asset Solution

To deliver the best possible experience while staying 100% compliant with WhatsApp specifications:

1. **Native WhatsApp Static Sticker (`whatsapp/static-sticker.webp`)**
   - Dimensions: `512 × 512 px`
   - Format: Transparent WebP with crisp thick white die-cut outline
   - File size: Strictly `< 100 KB` (WhatsApp requirement)
   - Clean artwork: **No fake play button or fake waveform controls**

2. **Native WhatsApp Animated Sticker (`whatsapp/animated-sticker.webp`)**
   - Dimensions: `512 × 512 px`
   - Format: Transparent Animated WebP, 12 fps, 3.5s seamless loop
   - File size: Strictly `< 500 KB` (WhatsApp animated sticker requirement)
   - Clean artwork: **No fake play button or fake waveform controls**
   - Includes bounce, floating hearts, warm attic window glow, bouquet sway, confetti burst, and golden ribbon shine.

3. **Interactive Sound Sticker Web Experience (`/s/<slug>`)**
   - Shared via WhatsApp with rich Open Graph preview card and accompanying Egyptian Arabic message (`whatsapp/sharing-message.txt`).
   - Tapping anywhere on the 3D sticker plays the original Egyptian Zaghroota + _"ألف مبروك يا عروسة!"_ audio with a live audio-reactive waveform.
   - Includes the prominent **"افتح كارت الدعوة 💌"** CTA that opens the exact invitation page (`/i/<slug>`).
