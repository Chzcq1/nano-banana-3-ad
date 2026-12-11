# Nano Banana 3 – "Today, pixels become layers."
26 s, 30 fps keynote-style ad built 100% in code (HTML/CSS/SVG rendered by headless Chrome via Playwright).

## Requirements
Node.js 22, Google Chrome (`/usr/bin/google-chrome`), ffmpeg, Python 3 (`pip install edge-tts numpy pillow scipy soundfile pyloudnorm`).

## Setup
    npm install

## Review stills (9:16)
    node scripts/render_v2.mjs --mode stills --aspect 9x16
Output: `out/stills_v2/9x16/`. Add `--safe-zone` to overlay the IG Reels safe zone.

## Full render (resumable, run in chunks)
    node scripts/render_v2.mjs --mode full --aspect 9x16 --start 0 --end 389
    node scripts/render_v2.mjs --mode full --aspect 9x16 --start 390 --end 779
    ffmpeg -framerate 30 -i out/frames_v2_9x16/frame_%04d.jpg -i audio/master_mix.wav \
      -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest out/nb3_9x16.mp4

## Layout
- `src/keynote_v2.html` – scene engine (`window.renderFrame`), 13 scenes
- `src/timing.json` – voice word timings
- `scripts/` – renderer and audio tools
- `assets/` – official Gemini Sparkle / Google G SVGs (never redraw), generated layers
- `audio/master_mix.wav` – voice + music + SFX mix

## Status
9:16 layout is in review (stills approved scene by scene). 16:9 layout is still to do. Safe zone: top >= 20%, bottom >= 22%.
