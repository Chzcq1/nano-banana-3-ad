# heyclicky-launch motion spec

Target: `.reanimate/drive-clone/ref.mp4` (full video, `0.00s–35.22s`, 11 scenes)   Viewport: `1276x718`   Fps: `10` (verify) / `30` (final render)
Destination: `src/heyclicky_clone.html` (standalone HTML/CSS/SVG/Canvas + JS deterministic timeline `window.renderFrame(tSec)` + live browser player)
Fidelity: **pixel-faithful** (`mean pixel mismatch ≤ 2%`, per user request: "match it exactly")
Reference capture: `.reanimate/drive-clone/ref/frames` (351 PNG frames at 10 fps)

## Architecture & Asset Policy
Per user choice:
- **Pure HTML/CSS/SVG/Canvas scenes**: Scene 6 (Apple Notes highlight & zoom-out), Scene 7 (16-dot corner brackets → colorful rotating circle), Scene 8 Right ("Create your own Clickys" black dot-grid card + extracted character sprites), Scene 9 Cards (frosted-glass hanging cards on extracted sky backdrop), Scene 10 (light architectural grid + floating UI widgets + "your apps / workflow / ai buddy / buddy"), Scene 11 (white dot-grid outro with winking `^ ^` logo + typing "Meet heyclicky|").
- **Composited footage scenes**: Scenes 1–5 (`0.00s–12.90s`, sunrise/sky clouds + 3D floating cards + glossy cloud mascot/refraction glass orb + macOS desktop + live FL Studio / 3D Anatomy / Terminal screen recordings), Scene 8 Left (Clicky picker app recording), and Scene 9 Sky backdrop use cleanly extracted frame/video assets in `assets/heyclicky/` composited inside HTML/CSS scene containers.

## Scene Timeline (t = 0.00s to 35.22s)
| # | Scene | Time range | Visual & Motion Summary | Implementation |
|---|---|---|---|---|
| 1 | Intro Sky & Floating Icons | `0.00s – 1.50s` | Sunrise gradient → blue sky clouds, 3D floating cards, center `^ ^` + typing `Meet heyclicky|` | Extracted footage layer in HTML stage |
| 2 | Zoomed Sky & Subtitle | `1.50s – 3.55s` | Closer sky, large `^ ^` + `Meet heyclicky|`, typing `an ai buddy that lives on your mac`, beachball, `hey, Roshan Studio!` cursor badge | Extracted footage layer in HTML stage |
| 3 | Cloud Mascot & Glass Orb | `3.55s – 5.55s` | White bg, blue cloud mascot + `hey, how can I help you?` pill, pointer hover/click, glossy glass orb radial expansion | Extracted footage layer in HTML stage |
| 4 | macOS Desktop Showcase | `5.55s – 8.35s` | macOS Sequoia desktop, Dock, 3D Anatomy + FL Studio + Laptop Notes typing, brief warm wallpaper shift `7.1s–7.7s` | Extracted footage layer in HTML stage |
| 5 | 3 App Context Demos | `8.35s – 12.95s` | White bg + top Cloud Buddy: (5a) FL Studio `8.35–10.55s`, (5b) 3D Anatomy + red arrow `10.55–11.95s`, (5c) System/Terminal green bar `11.95–12.95s` | Extracted footage layer in HTML stage |
| 6 | Apple Notes Highlight & Zoom | `12.95s – 16.15s` | Close-up Notes text (`Poppins 300`), yellow highlight `#fef0a3` sweeps left→right across `"But HeyClicky doesn't just answer questions."` (`13.0–14.0s`), smooth ease-out zoom-out to full floating Notes card (`13.9–14.3s`), holds through `16.15s` | **100% HTML/CSS** |
| 7 | Dot-Grid → Colorful Circle | `16.15s – 19.95s` | Dot-grid bg `#faf9fb`; 16 blue dots (`#3b9eff`) form corner brackets while `"Give it a Goal"` reveals (`16.15–17.15s`); dots morph smoothly into a 16-dot colorful circle (blue/green/yellow/red) rotating clockwise while `"and your Clicky can help complete the work for you."` reveals (`17.15–19.95s`) | **100% HTML/CSS/Canvas** |
| 8 | Create Your Own Clickys | `19.95s – 23.55s` | Split-screen on `#faf9fb` dot-grid frame: left = Clicky picker app clip; right = black `#040404` dot-grid card with kinetic `"Create [3 sprites] / [5 sprites] your / own Clickys"` popping in (`19.95–20.80s`), sliding up at `23.15–23.55s` | **HTML/CSS + extracted sprites & left app clip** |
| 9 | Blue Sky + Frosted Glass Cards | `23.55s – 28.95s` | Extracted moving blue sky backdrop; 3 frosted-glass cards (`border: 1px solid rgba(255,255,255,0.65)`, vertical top string + white dot) glide vertically: (1) `They remember their purpose` `23.55–24.90s`, (2) `Keep Context` `24.90–26.20s`, (3) `Work alongside you` `26.20–28.95s` | **HTML/CSS/SVG cards + extracted sky** |
| 10 | Your Apps / Workflow / Buddy | `28.95s – 32.55s` | Light architectural grid + dot pattern + 8 floating minimalist macOS UI widgets; kinetic center text: `"your apps"` (stroked light-blue `apps`) `28.95–30.10s`, `"your workflow"` (letter wave over blue pointer) `30.10–31.50s`, `"your ai buddy"` (blue selection highlight `#bfe5ff`) `31.50–32.30s`, `"your buddy"` `32.30–32.55s` | **100% HTML/CSS/SVG** |
| 11 | White Outro — Meet heyclicky | `32.55s – 35.22s` | Dot-grid bg `#faf9fb`, black rounded-cap SVG `^ ^` logo (winks right eye `32.95–33.10s`), typing `"Meet heyclicky|"` (`32.55–33.25s`) + blinking vertical caret `|` (`~0.5s` half-period) | **100% HTML/CSS/SVG** |

## Style Facts
- Viewport: `1276 × 718`
- Primary Font: `Poppins` (weights 300, 400, 500) + `Inter` fallback
- Background dot-grid: `#faf9fb` with `2px` dots (`rgba(0,0,0,0.06)`) spaced ~`22px`
- Notes highlight: `#fef0a3` with `#111111` text vs `#9a9a9a` unhighlighted text
- Scene 10 selection highlight: `#c4e7ff`, blue cursor `#2c8fff`, grid lines `rgba(0,0,0,0.18)`
