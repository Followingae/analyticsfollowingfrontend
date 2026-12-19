# Event Pass

A printed conference pass on a woven lanyard and a badge reel, held by a metal clip. Pull it and the reel pays out a taut string; let go and it winds back. Double-click to turn it over. It arrives by Drop or Gather. Light and dark (it follows the page, or pin it with `appearance`).

```jsx
<EventPass />
```

The 10 settings you changed on MetalForge are baked in, so that one line draws what you tuned. Every setting below is also a prop: `<EventPass cloth="#32302e" reveal="gather" />`.

## Add it to your app

It needs React 18 or 19, three.js and React Three Fiber:

```sh
npm install three @react-three/fiber
```

Copy `EventPass.jsx` and the `selvedge/` folder (with its `fonts/`) into your source, next to each other, then:

```jsx
import { EventPass } from "./EventPass.jsx";

<div style={{ height: 640 }}>
  <EventPass />
</div>
```

It fills the box you put it in (at least 480px tall). The fonts are found with `new URL(…, import.meta.url)`, which Vite, Next.js and webpack 5 all understand.

## Turn it over, play it again, zoom

```jsx
const pass = useRef(null);
<EventPass ref={pass} />

pass.current.turn();      // turns it over
pass.current.replay();    // plays its reveal again
pass.current.zoom(1);     // closer (-1: further)
pass.current.zoomReset();
```

## Every setting

| Prop | What | Type | Default |
| --- | --- | --- | --- |
| `appearance` | Light or dark | "auto" · "dark" · "light" | `auto` |
| `name` | Name (two lines) | text | `"Lina\nVoss"` |
| `role` | Role | text | `Motion Designer` |
| `season` | season | text | `SS 27` |
| `lanyardWord` | lanyard word | text | `METALFORGE` |
| `label` | Number label | text | `PASS` |
| `number` | Number | text | `No. 118` |
| `glowA` | Glow · blue (dark mode) | colour | `#3a56b8` |
| `glowALight` | Glow · blue (light mode) | colour | `#8fa5e6` |
| `glowB` | Glow · violet (dark mode) | colour | `#7b4cc4` |
| `glowBLight` | Glow · violet (light mode) | colour | `#b597ea` |
| `glowC` | Glow · pink (dark mode) | colour | `#cf5aa6` |
| `glowCLight` | Glow · pink (light mode) | colour | `#eea2d0` |
| `pvc` | card (dark mode) | colour | `#f6f5f2` |
| `pvcLight` | card (light mode) | colour | `#f8f7f4` |
| `pvcInk` | ink (dark mode) | colour | `#1d1d1f` |
| `pvcInkLight` | ink (light mode) | colour | `#1d1d1f` |
| `lanyard` | lanyard (dark mode) | colour | `#6a4bd6` |
| `lanyardLight` | lanyard (light mode) | colour | `#6a4bd6` |
| `lanyardText` | lanyard words (dark mode) | colour | `#ffffff` |
| `lanyardTextLight` | lanyard words (light mode) | colour | `#ffffff` |
| `reel` | badge reel (dark mode) | colour | `#1b1b1d` |
| `reelLight` | badge reel (light mode) | colour | `#1b1b1d` |
| `metal` | Eyelet metal (dark mode) | colour | `#9a9ca2` |
| `metalLight` | Eyelet metal (light mode) | colour | `#a9abb1` |
| `gravity` | Gravity | number | `22` |
| `damping` | Air drag | number | `0.4` |
| `air` | Hand wind | number | `1` |
| `breeze` | Idle breeze | number | `0` |
| `cordGive` | Give (elastic) | number | `0.5` |
| `cordStretch` | Stretch at the stop | number | `0.12` |
| `cordDamp` | Bounce damping | number | `0.6` |
| `reelSpeed` | Reel winds back at | number | `4.5` |
| `reelBrake` | Reel slows down by | number | `9` |
| `reveal` | Reveal | "drop" · "gather" | `drop` |
| `landingGlow` | Gather · landing glow | number | `0.9` |
| `weaveTime` | Reveal time (s) | number | `2.2` |
| `flipTime` | Turn time (s) | number | `1.1` |
| `facing` | Face-forward pull | number | `5` |
| `appearance` | Appearance | "auto" · "dark" · "light" | `auto` |

The fonts (Inter and Geist Mono) are under the SIL Open Font License — keep THIRD-PARTY-NOTICES.txt with them.
