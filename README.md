# PaletteForge — Color Palette Generator & Exporter

Generate beautiful, harmonious color palettes from any base color — then export them as CSS variables, a Tailwind config, JSON or an SVG swatch. Free, no sign-up, 100% client-side.

**Live demo:** https://paletteforge-dilawars-projects-825d5766.vercel.app/

## What it does

- **6 harmony rules** — Analogous, Complementary, Triadic, Split Complementary, Tetradic and Monochromatic, each explained in plain English. Pick any base color (color picker or hex input) and get a 5-color palette instantly.
- **Shuffle & lock** — one click generates a fresh palette; lock any swatch with 🔒 and Shuffle keeps it while randomizing the rest.
- **Click to copy** — click any swatch to copy its hex code; per-color HEX / RGB / HSL values with one-click copy buttons.
- **WCAG contrast at a glance** — every swatch shows its contrast ratio vs white and vs dark text, plus the best text color to use on it.
- **Export anywhere** — copy or download the palette as CSS variables, a Tailwind config snippet, JSON (with hex/RGB/HSL per color) or an SVG swatch strip.
- **10 curated presets** — Sunset Glow, Ocean Deep, Forest Calm, Berry Sorbet, Nordic Mist, Candy Pop, Desert Dusk, Neon Night, Citrus Fresh and Slate & Gold — click to load, then tweak.
- **Save your palettes** — save up to 12 palettes in localStorage, reload or delete them anytime. Your last palette is remembered automatically.
- **Private by design** — everything runs in the browser; nothing is uploaded.

## How designers & developers use it

- **Start a brand palette** — pick your brand color, try the harmony rules, export the CSS variables straight into your project.
- **Theme a UI fast** — generate a palette, check the contrast ratios, and copy the Tailwind snippet into `tailwind.config.js`.
- **Break a creative block** — Shuffle until something clicks, lock the colors you love, keep shuffling the rest.
- **Share a palette** — download the SVG swatch or JSON and send it to a teammate or client.

## Tech stack

- **Next.js 14** (App Router) + **React 18**
- **TypeScript**
- **Tailwind CSS**
- Fully client-side — no API keys, no backend, no database

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Tests

The color engine (`lib/palette.ts`) is unit-tested — hex/HSL round-trips, all six harmony rules, WCAG contrast math (black/white = 21:1), and all four exporters:

```bash
npx tsx test-lib.mts
```

## Project structure

```
app/
  layout.tsx      # metadata + page shell
  page.tsx        # the whole tool UI (generator, swatches, export, presets)
  globals.css     # Tailwind
lib/
  palette.ts      # color math, harmony generation, contrast, exporters, presets
test-lib.mts      # unit tests for the color engine
```

## License

MIT — use it however you like.
