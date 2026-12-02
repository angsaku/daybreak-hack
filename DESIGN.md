# DESIGN.md — Daybreak Hack

> One night, top to bottom: the page starts at midnight and ends at sunrise, and the text changes from moonlight to ink at the exact point the sky gets bright.

## 1. Visual Theme & Atmosphere

**Style**: Dark Tech palette × Minimal Pure restraint ("dusk-to-dawn gradient")
**Keywords**: nocturnal, luminous, focused, overnight, electric, optimistic, sunrise
**Tone**: confident, warm-hearted builder energy — NOT cyberpunk glitch, NOT corporate SaaS, NOT playful/cartoonish
**Feel**: a rooftop at 05:58. The laptops are still glowing and the horizon has just turned pale blue.

**Interaction Tier**: L2 Smooth
**Dependencies**: CSS + vanilla JS (IntersectionObserver, a single rAF scroll loop). No GSAP, no Lenis, no WebGL.

**Narrative rule:** scrolling moves time forward. Sections are ordered night → day, and each section's gradient starts on the colour the previous one ended on, so the page reads as one sky.

| # | Section | Zone | Background |
|---|---------|------|------------|
| 1 | Hero | night | `sky-0 → sky-1` + aurora + stars |
| 2 | Hook (landmark line-art strip + stats) | night | `sky-1` |
| 3 | Tracks (bento) | night | `sky-1 → sky-2` |
| 4 | Prizes | night | `sky-2 → sky-3` |
| 5 | Sunrise | night text on top, visual below | `sky-3 → sky-4 → sky-5 → sky-6` |
| 6 | Schedule | day | `sky-6 → sky-7` |
| 7 | Judges | day | `sky-7` |
| 8 | FAQ | day | `sky-7` |
| 9 | CTA | day | `sky-7` + blue/violet glow card |
| 10 | Footer | day | `sky-7` |

**Judges section:** a header with a scoring-criteria card beside it. Weight bars (`scaleX(var(--w))`, violet → blue-deep) grow when they scroll into view. Below that is a 3/2/1-column grid of judge cards. Avatars are **abstract sky gradients with initials and a thin cyan horizon line**, not photos: the judges are fictional, so no real faces are used. On hover the avatar tilts −4° and lifts.

## 2. Color Palette & Roles

```css
:root {
  /* Sky ramp: night (0) → morning (7) */
  --sky-0: #06051A;  --sky-1: #0D0A2C;  --sky-2: #1B1162;  --sky-3: #3A1FA8;
  --sky-4: #2F5BFF;  --sky-5: #9DB4FF;  --sky-6: #E6EAFF;  --sky-7: #F7F8FF;

  /* Accents */
  --violet: #7C5CFF;  --violet-soft: #B9A8FF;
  --blue: #2F6BFF;    --blue-deep: #2453E0;  --blue-deeper: #1A3FB8;
  --cyan: #4FD4FF;    --cyan-deep: #0B6F94;

  /* Text */
  --moon: #F2F0FF;  --moon-2: #A9A3D6;  --moon-3: #8A84BF;   /* night */
  --ink:  #0E0B2B;  --ink-2:  #4A4670;  --ink-3:  #625E8A;   /* day   */

  /* RGB helpers */
  --sky0-rgb: 6,5,26;  --sky1-rgb: 13,10,44;  --sky7-rgb: 247,248,255;
  --violet-rgb: 124,92,255;  --blue-rgb: 47,107,255;  --cyan-rgb: 79,212,255;
  --ink-rgb: 14,11,43;  --moon-rgb: 242,240,255;  --white-rgb: 255,255,255;

  /* Semantic */
  --success: #2BD9A0;  --error: #FF5C7A;  --warning: #FFC34D;
}

/* Components only read zone tokens */
[data-zone="night"] {
  --text: var(--moon); --text-secondary: var(--moon-2); --text-tertiary: var(--moon-3);
  --accent: var(--violet-soft); --accent-hover: var(--moon); --link: var(--cyan);
  --surface: rgba(var(--moon-rgb), .045); --surface-hover: rgba(var(--moon-rgb), .08);
  --border: rgba(var(--moon-rgb), .12); --border-hover: rgba(var(--moon-rgb), .26);
  --btn-bg: var(--moon); --btn-bg-hover: var(--sky-7); --btn-text: var(--ink);
  --focus: var(--cyan); --glow-rgb: var(--violet-rgb); --spot-rgb: var(--violet-rgb);
}
[data-zone="day"] {
  --text: var(--ink); --text-secondary: var(--ink-2); --text-tertiary: var(--ink-3);
  --accent: var(--blue-deep); --accent-hover: var(--blue-deeper); --link: var(--blue-deep);
  --surface: rgba(var(--white-rgb), .72); --surface-hover: rgba(var(--white-rgb), .95);
  --border: rgba(var(--ink-rgb), .1); --border-hover: rgba(var(--blue-rgb), .38);
  --btn-bg: var(--blue-deep); --btn-bg-hover: var(--blue-deeper); --btn-text: var(--sky-7);
  --focus: var(--blue-deep); --glow-rgb: var(--blue-rgb); --spot-rgb: var(--blue-rgb);
}
```

**Color Rules:**
- Raw hex appears only in `:root`. Everything else uses variables.
- Text colour is never chosen per element. It comes from the section's `data-zone`.
- Night primary buttons are **light pills with ink text**. Violet or blue fills with white text fall below 4.5:1 at button size.
- On light backgrounds, blue text uses `--blue-deep` (≈6:1), never `--blue` (≈4.4:1).
- Night text only sits on `sky-0` to `sky-3`, plus the `sky-3/4` blend in the top 45% of Sunrise. Nothing readable goes on `sky-4` to `sky-5`.
- Cyan is a highlight colour for glints, carets and the clock at dawn. It's never used for body text on day sections.

## 3. Typography Rules

```css
@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
--font-display: 'Unbounded', 'Space Grotesk', system-ui, sans-serif;
--font-body: 'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif;
--font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;
```

| Role | Font | Size | Weight | Line Height | Letter Spacing |
|------|------|------|--------|-------------|----------------|
| Hero H1 | Unbounded | clamp(2.5rem, 6.6vw, 5.75rem) | 800 | 1.02 | -0.035em |
| Section H2 | Unbounded | clamp(2rem, 4.4vw, 3.5rem) | 700 | 1.08 | -0.03em |
| H3 | Unbounded | 1.3rem | 700 | 1.25 | -0.015em |
| Stat / prize number | Unbounded | clamp(2.5rem, 5vw, 4.25rem) | 700–800 | 1 | -0.04em, tabular-nums |
| Body | Manrope | 1.0625rem (1rem mobile) | 400 | 1.65 | — |
| Lead | Manrope | clamp(1.0625rem, 1.4vw, 1.25rem) | 400 | 1.65 | — |
| Label / eyebrow | JetBrains Mono | .8125rem | 500 | 1.4 | .14em, uppercase |
| Mono / times | JetBrains Mono | .875–.9375rem | 400–500 | 1.8 | — |

**Typography Rules:**
- H2 max width is 18ch and the hero H1 is 13ch, so each wraps to 2–3 lines.
- The display font is only used for headings and numbers, never paragraphs.
- Times and countdowns are always mono, so they read like the event clock.
- **NEVER use**: Inter, Roboto, Arial, Poppins, Montserrat, or system serif.

**Text Decoration** (from `text-decoration-rules.md`, Dark Tech column):
- Hero H1: gradient on the **single keyword "dawn."** only (violet-soft → cyan shimmer). No glow, so effects don't stack.
- Section H2: no gradient (optional for Dark Tech; declined for restraint).
- Eyebrows: a 18px leading rule (`::before`) in the accent colour.
- Body copy: no decoration.

## 4. Component Stylings

### Buttons
```css
.btn { --mx:0px; --my:0px; display:inline-flex; align-items:center; gap:10px; min-height:52px; padding:0 26px;
  border-radius:999px; border:1px solid transparent; font-weight:700; text-decoration:none; cursor:pointer;
  transform:translate(var(--mx),var(--my));
  transition:transform var(--dur) var(--ease-out), background-color var(--dur-fast) ease,
             border-color var(--dur-fast) ease, box-shadow var(--dur) var(--ease-out); }
.btn:hover svg { transform:translateX(3px); }
.btn-primary { background:var(--btn-bg); color:var(--btn-text); }
.btn-primary:hover { background:var(--btn-bg-hover); box-shadow:0 10px 40px -8px rgba(var(--glow-rgb),.65); }
.btn-primary:active, .btn-ghost:active { transform:translate(var(--mx),var(--my)) scale(.97); }
.btn-ghost { background:transparent; color:var(--ghost-text); border-color:var(--border-hover); }
.btn-ghost:hover { background:var(--surface-hover); border-color:var(--text-tertiary); }
.btn:focus-visible { outline:2px solid var(--focus); outline-offset:4px; border-radius:999px; }
.btn[disabled], .btn[aria-disabled="true"] { opacity:.45; cursor:not-allowed; box-shadow:none; transform:none; pointer-events:none; }
.btn-sm { min-height:44px; padding:0 18px; }
```

### Cards (SpotlightCard)
```css
.card { --mx:50%; --my:50%; position:relative; isolation:isolate; overflow:hidden; padding:clamp(24px,3vw,36px);
  border-radius:var(--radius-lg); background:var(--surface); border:1px solid var(--border);
  transition:border-color var(--dur) var(--ease-out), background-color var(--dur) var(--ease-out), transform var(--dur) var(--ease-out); }
.card::before { content:""; position:absolute; inset:0; z-index:-1; opacity:0; transition:opacity var(--dur) var(--ease-out);
  background:radial-gradient(420px circle at var(--mx) var(--my), rgba(var(--spot-rgb),.28), transparent 60%); }
.card:hover { border-color:var(--border-hover); background:var(--surface-hover); transform:translateY(-3px); }
.card:hover::before, .card:focus-within::before { opacity:1; }
.card:focus-within { border-color:var(--border-hover); }
```

### Navigation
```css
.nav { position:fixed; top:14px; left:50%; transform:translateX(-50%); width:min(calc(100% - 24px),1160px);
  border-radius:999px; border:1px solid var(--border); background:rgba(var(--sky0-rgb),.42);
  backdrop-filter:blur(12px) saturate(140%); transition:background-color var(--dur), box-shadow var(--dur); }
.nav.is-scrolled { box-shadow:0 12px 40px -18px rgba(var(--sky0-rgb),.8); }
.nav[data-zone="day"] { background:rgba(var(--white-rgb),.74); }  /* JS flips zone at the sunrise line */
.nav-links a { min-height:44px; padding:0 14px; border-radius:999px; color:var(--text-secondary); }
.nav-links a:hover { color:var(--text); background:var(--surface-hover); }
```
Below 900px, the links collapse into a `.nav-toggle` that opens `.nav-panel`. Escape and link clicks close it, and `aria-expanded` stays in sync.

### Links
```css
.link { color:var(--link); text-decoration:none;
  background:linear-gradient(currentColor,currentColor) 0 100% / 0 1px no-repeat;
  transition:background-size var(--dur) var(--ease-out); }
.link:hover { background-size:100% 1px; }
```

### Tags / Badges
```css
.tag { display:inline-flex; align-items:center; gap:6px; min-height:30px; padding:0 12px; border-radius:999px;
  border:1px solid var(--border); background:var(--surface); font:500 .75rem/1 var(--font-mono);
  letter-spacing:.06em; color:var(--text-secondary); }
.tag-dot::before { content:""; width:6px; height:6px; border-radius:50%; background:var(--success); box-shadow:0 0 10px var(--success); }
```

### Event Clock (hidden detail)
A pill in the nav with a dotted arc and a moving dot. The time maps scroll progress to **18:00 → 06:00**. Past 60% the dot turns cyan, and at the bottom it reads `06:00 ✓` while the footer shows "You made it to sunrise." It's decorative, so it's marked `aria-hidden`.

### FAQ Accordion
`<details>/<summary>` with a 64px-minimum row, a plus icon that rotates 45° and fills `--blue-deep` when open, a `--accent` colour on hover, and native keyboard support.

### Timeline
A vertical rail (`::before`) plus a progress fill (`::after`, `scaleY(var(--fill))`, violet → blue-deep). Each dot turns `.passed` as the fill reaches it. Key moments (19:30, 05:30, 06:00) use the display font.

## 5. Layout Principles

**Container:** max 1200px plus gutters, `padding-inline: clamp(20px, 4vw, 40px)`. The CTA card is centred text with a 16ch H2.

**Spacing Scale:**
- Section padding: `clamp(88px, 12vw, 152px)` top and bottom
- Section head to content: `clamp(40px, 6vw, 72px)`
- Component gap: 16px (cards), 14px (buttons)
- Card internal padding: `clamp(24px, 3vw, 36px)`
- Radii: 10 / 18 / 28px, pills 999px

**Grid:**
```css
.bento { display:grid; grid-template-columns:repeat(6,1fr); gap:16px;
  grid-template-areas:"a a a a b b" "a a a a c c" "d d d e e e"; }
.prize-grid { display:grid; grid-template-columns:1.3fr 1fr; gap:16px; }
.schedule-grid, .faq-grid { display:grid; grid-template-columns:1fr 1.4fr; gap:clamp(40px,6vw,96px); }
.stats { display:grid; grid-template-columns:repeat(4,1fr); }  /* hairline dividers between */
```

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| Flat | border `--border` only | stats, timeline rows, FAQ rows |
| Surface | `--surface` fill + border | cards, tags, clock |
| Lifted | `translateY(-3px)` + `--border-hover` + spotlight | card hover |
| Glow | `0 10px 40px -8px rgba(glow, .65)` | primary button hover |
| Floating | backdrop blur 12px + `0 12px 40px -18px` shadow | nav after scroll |

Elevation at night comes from **light** (glows, spotlights), not dark drop shadows. In daytime, shadows are ink-tinted at 0.28 or less.

## 7. Animation & Interaction

**Motion Philosophy**: time passing. Things rise like the sun (translateY and masks), and only `transform`/`opacity` animate.
**Tier**: L2

### Dependencies
None. Fonts come from Google Fonts. JS is `main.js` (vanilla, deferred). The `html.js` class is set inline in `<head>` so content stays visible without JS.

### Signature motion (6 required categories)
| Category | Effect | Where |
|---|---|---|
| Text — Hero H1 | word mask reveal (`rise-in`, 70ms stagger) + gradient shimmer on "dawn." | Hero |
| Text — Section H2 | word rise on scroll (`[data-rise]`, 55ms stagger) | every H2 |
| Text — Body/Label | character scramble on eyebrows; typewriter terminal | eyebrows; AI track card |
| Animation — element | magnetic CTAs (rAF-throttled, 0.22/0.32 pull) | Register buttons |
| Component | SpotlightCard bento (pointer-tracked radial glow) | Tracks, Prizes |
| Background | drifting aurora (3 radial gradients, no blur filter) + twinkling stars | Hero |

**Wow moments:** ① the hero aurora and headline reveal ② a drifting line-art skyline of six Indonesian landmarks (Borobudur, Monas, Sura & Buaya, candi bentar, Ampera, pinisi), each with its own motion and click reaction, then stat count-ups ③ the uneven spotlight bento grid. **Hidden detail:** the nav event clock and the "06:00" footer line.

### Entrance Animation
```css
@keyframes rise-in { from { transform:translateY(105%); } to { transform:none; } }
@keyframes fade-up { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:none; } }
.js .hero .h1 .w-i { transform:translateY(105%); animation:rise-in 1.1s var(--ease-out) forwards; animation-delay:calc(200ms + var(--i)*70ms); }
.js .hero-stagger > * { opacity:0; animation:fade-up 1s var(--ease-out) forwards; animation-delay:calc(700ms + var(--i,0)*120ms); }
```

### Scroll Behavior
```css
.js .reveal { opacity:0; transform:translateY(28px); transition:opacity 1s var(--ease-out), transform 1s var(--ease-out); transition-delay:calc(var(--d,0)*90ms); }
.js .reveal.in { opacity:1; transform:none; }
```
A single `requestAnimationFrame`-throttled scroll handler updates:
- nav `.is-scrolled` (y > 24) and nav `data-zone` (whatever is under y = 40px; Sunrise flips at 55% of its height)
- the event clock (progress → 18:00–06:00, dot along the arc)
- hero parallax: aurora `y*0.3`, content `y*0.12`, only while the hero is visible
- Sunrise `--rise` 0→1, which lifts the sun disc and brightens the halo
- schedule `--fill` and `.passed` dots

One IntersectionObserver (`threshold .12`, `rootMargin -12% bottom`) triggers reveals, word rises, count-ups, scrambles and the typewriter, then unobserves each element.

### Hover & Focus States
Every interactive element has both: buttons (glow, lift and arrow nudge), cards (spotlight and border), nav links (surface fill), footer links (underline grow), FAQ rows (accent colour and icon fill). The global `:focus-visible` style is a 2px `--focus` outline with a 3–4px offset.

### Special Effects
- Aurora: three `radial-gradient(closest-side, …)` ellipses animating `translate3d/scale` over 22–30s. Their edges are naturally soft, so **no `filter: blur()`** is needed.
- Marquee: two identical tracks, `translateX(-100%)` over 38s, linear.
- Sun: `translate(-50%, calc((1 - var(--rise)) * 62%))`, so it rises from behind the horizon band.

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior:auto; }
  *, *::before, *::after { animation-duration:.001ms !important; animation-iteration-count:1 !important; transition-duration:.001ms !important; transition-delay:0ms !important; }
  .js .hero .h1 .w-i, .js [data-rise] .w-i { transform:none; }
  .js .hero-stagger > *, .js .reveal { opacity:1; transform:none; }
  .grad, .terminal .caret { animation:none; }   /* landmarks.js renders one still frame */
  .aurora, .aurora span, .hero-inner, .btn { transform:none !important; }
}
```
In JS, a reduced-motion setting skips scramble, count-up, typing, the magnet effect and parallax. The sun is set fully risen and the timeline fully filled. The clock still updates, because it shows information and isn't motion.

## 8. Do's and Don'ts

### Do
- ✅ Keep the night → day order. New sections go where their time of night belongs.
- ✅ Start each section's gradient on the colour the previous one ended on.
- ✅ Set `data-zone` on every section and let the tokens choose text colours.
- ✅ Animate only `transform` and `opacity`, and throttle all pointer and scroll work with rAF.
- ✅ Write times as 24h mono (`05:30`), so the page reads like the event clock.
- ✅ Keep touch targets at 44×44px or larger, including nav links, the toggle and FAQ rows.
- ✅ Mark everything as fiction: there are no real sponsors, judges or registration links.

### Don't
- ❌ Don't put night-zone (light) text on `sky-4`/`sky-5`. That's where contrast collapses.
- ❌ Don't use `--blue` or `--violet` as a button fill with white text (under 4.5:1).
- ❌ Don't add gradient text beyond the hero keyword, and never on body copy or stats.
- ❌ Don't use `filter: blur()` on moving elements. Backdrop blur is limited to the nav (12px).
- ❌ Don't add WebGL, Lenis, scroll-jacking or pinned sections. This page is L2.
- ❌ Don't add a custom cursor or a global cursor replacement.
- ❌ Don't use emoji as icons. Use the inline SVG symbols in `index.html` (lucide-style).
- ❌ Don't hardcode hex outside `:root`.
- ❌ Don't use a third accent hue. A warm orange sunrise isn't in the palette, so the sun is white-blue.
- ❌ Don't leave three screens in a row without a signature moment.

## 9. Responsive Behavior

| Name | Width | Key Changes |
|------|-------|-------------|
| Desktop | > 1024px | 6-col bento, 4 stats, two-column schedule/FAQ with sticky schedule head |
| Tablet | 901–1024px | 2-col bento (`a a / b c / d e`), 2×2 stats |
| Small tablet | 601–900px | nav links → menu toggle, Register pill hidden in the nav (still in the hero and CTA), single-column prizes/schedule/FAQ |
| Mobile | ≤ 600px | 1-col bento, full-width buttons, timeline time above the title, Sunrise `min-height:150svh`, clock arc hidden (time only) |

**Touch Targets:** minimum 44×44px. Primary buttons are 52px tall.
**Collapsing Strategy:** grids reduce 6 → 2 → 1 columns. Side-by-side headers stack. The sticky schedule header becomes static. The body has `overflow-x: clip` and the landmark strip is clipped by its own box, so nothing scrolls sideways.

```css
@media (max-width:1024px){ .bento{grid-template-columns:1fr 1fr;grid-template-areas:"a a" "b c" "d e"} .stats{grid-template-columns:repeat(2,1fr)} }
@media (max-width:900px){ .nav-links{display:none} .nav-toggle{display:inline-flex} .prize-grid,.schedule-grid,.faq-grid{grid-template-columns:1fr} .schedule .section-head{position:static} }
@media (max-width:600px){ .bento{grid-template-columns:1fr;grid-template-areas:"a" "b" "c" "d" "e"} .hero-actions .btn,.cta-actions .btn{flex:1 1 100%} .sunrise{min-height:150svh} .timeline li{grid-template-columns:1fr} }
```
