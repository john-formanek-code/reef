# REEF · Jan Formánek

The personal site at [www.ycfounder.dev](https://www.ycfounder.dev/). It uses self-hosted Geist Mono, plain JavaScript and interactive ASCII octopuses.

## Local preview

Run with Node.js 20+ and a static file server. No package install is needed.

```sh
node build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/. Rebuild after edits. Use a fresh output directory when removing routes. Vercel runs the same build and serves only `dist/`.

## Editing the site

Keep the page sections in `index.html`. The build preselects each section for direct visits, writes titles, descriptions, canonical and social tags, and generates the sitemap, robots file and 404 document. A detail page uses its first plain paragraph as its description. Keep the Person data, homepage links, venture carousel and CV aligned. Add future approved external material to the relevant venture’s links when available.

The router keeps the reef alive between pages. It supports browser history and old hashes such as `#/writing`, `#/about` and `#/ventures/lawie`. Legacy project and venture links to Arc Liquid are handled in `assets/app.js` and `vercel.json`. Direct routes use trailing slashes.

| Page | Contents |
| --- | --- |
| `/` | Founder introduction, contact links and interactive reef |
| `/ventures/` | Lawie Labs, Noesea, Corthex Capital, Eraivo, Arc Liquid and CEASE Labs |
| `/projects/` | OpenEdge, AI Snake Lab, Poker Lab, csCookbook, RSA-SHA and Starbase |
| `/gallery/` | Live ASCII studies |
| `/writing/` | A gateway to [Supranthropy](https://www.supranthropy.org/) with its official symbol and a short introduction |
| `/bragging/` | Estimated AI usage across accounts and ventures |
| `/cv/` | Online CV and two-page PDF |

## Sources and review

- The founder supplied the portfolio and public CEASE Labs program descriptions. Keep NULL, Watchdog and 404 under CEASE Labs. Its start date is unspecified. Arc Liquid’s production availability is unconfirmed. The carousel ends with an external [OFFCHAIN SUPPLY](https://offchainsupply.com/) brand link at `/ventures/#offchain-supply`. Keep it separate from the six venture profiles.
- The [Supranthropy school](https://www.supranthropy.org/) supplies the logo. Keep the publications on the official site.
- Bragging uses the founder’s last estimate across AI accounts used for venture work. API value represents equivalent cost. Energy, emissions, water and driving distance are historical extrapolations. The original conversion factors and reporting period are unknown. Retain the figures until new usage records and conversion assumptions support an update.
- To update `Jan_Formanek_CV.pdf`, print the built CV in Chromium on A4 at 100% scale with browser headers and footers disabled. Use the canonical host for internal PDF links. Check both pages and link targets before committing.
- Check direct and hash navigation, both themes, the mobile menu, carousel keyboard controls, gallery and PDF after changes.

## Mouse and touch

| you do | the octopus does |
|---|---|
| move the cursor anywhere | eyes track it: the slit pupils slide toward the cursor, and they blink now and then |
| come close (within about 3.4R) | turns its arms toward you, and the nearest arm reaches out by inverse kinematics; close up, the tip curls around the cursor |
| linger | more arms join, up to 4 |
| move slowly over the mantle (petting) | chromatophores ripple outward from the cursor in a pink blush, the arms relax, it stops moving and the eyes widen |
| click or tap the body (poke) | it flinches: the skin flashes, the mantle shrinks briefly, the arms pull in, it blinks and backs off a little |
| press and hold or drag on it (grab) | the cursor changes to a grab cursor; up to 5 arms wrap the cursor and the body follows on an elastic leash with stretching arms. Let go and it jets away with a playful spin |
| fast flick | ink and dart, as before |
| click empty water | food, as before; clicking an octopus never drops food |
| touch | a tap pokes, press and drag grabs; touches on an octopus don't scroll the page |
| hover over a ventures card | the card's octopus swims to the cursor and reaches toward it (no grab or poke on cards, because they are links) |

All of this applies to the dimmed octopus on the content pages, the 404 octopus and the gallery tiles.

## Venture and project carousels

- **Mouse wheel and trackpad:** a vertical wheel (deltaY), a horizontal trackpad swipe (deltaX) and shift+wheel all scroll the row sideways with eased motion, then settle on the nearest card.
- **Keyboard:** ← and → move one card at a time; Home and End jump to the first and last card.
- **Mouse drag:** click and drag the row (grab cursor) with a fling. A drag never opens a card.
- **Touch:** native swipe with snap.

The wheel listener sits on `window` with `passive:false`, so the background canvas and the gaps between cards can't swallow it.

## Engine (`assets/reef.js`)

The engine simulates Verlet arms, the web, chromatophores, suckers, jet pulses,
curiosity, reaching, ink and flee, and feeding tip-to-mouth. Its main features include
- `Reef(canvas, {mini, count, skins, dim, zone, feed, auto})`
- `configure()`, called on every route change, which handles octopuses swimming in and out
- named skins
- arm tips drawn as `- | / \` line glyphs instead of tiles, so arms taper smoothly
- `data-avoid-box`
- the draw loop stops while the tab is hidden; mini canvases also stop when they are off-screen
  (IntersectionObserver)
- canvas-local input for the minis

`prefers-reduced-motion` slows everything to 30 %, types the quote instantly and stops the caret
blinking.

Other details:
- **Accessibility:** skip link, visible focus outlines, focus moves to `<main>` on navigation,
  `role="img"` and `aria-label` on every mini canvas, `aria-hidden` on the background canvas.
