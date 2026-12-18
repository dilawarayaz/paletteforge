// Unit tests for lib/palette.ts — run with: npx tsx test-lib.mts (or node --loader ts-node/esm)
import {
  normalizeHex, hexToRgb, rgbToHex, rgbToHsl, hslToHex, hexToHsl,
  generatePalette, randomHex, luminance, contrastRatio, bestTextOn,
  formatRgb, formatHsl, slugify, exportCssVars, exportTailwind, exportJson,
  exportSvg, PRESETS,
} from "./lib/palette.js";

let pass = 0, fail = 0;
function check(name: string, cond: boolean, extra = "") {
  if (cond) { pass++; console.log("PASS", name); }
  else { fail++; console.log("FAIL", name, extra); }
}
function approx(a: number, b: number, tol = 1) { return Math.abs(a - b) <= tol; }

// hex parsing
check("normalize #fff -> #ffffff", normalizeHex("#fff") === "#ffffff");
check("normalize abc123", normalizeHex("ABC123") === "#abc123");
check("normalize invalid -> null", normalizeHex("zzz") === null);
check("normalize empty -> null", normalizeHex("") === null);

// round trips
check("rgb round trip", rgbToHex(hexToRgb("#4f46e5")) === "#4f46e5");
check("hsl round trip red", hslToHex(hexToHsl("#ff0000")) === "#ff0000");
const tealHsl = hexToHsl("#0d9488");
check(
  "teal hsl values",
  approx(tealHsl.h, 174, 1) && approx(tealHsl.s, 84, 2) && approx(tealHsl.l, 31, 2),
  JSON.stringify(tealHsl)
);
const hsl = hexToHsl("#4f46e5");
check("indigo hue ~243", approx(hsl.h, 243, 2), JSON.stringify(hsl));
check("indigo sat ~75", approx(hsl.s, 75, 2), JSON.stringify(hsl));

// harmony generation: 5 valid hexes, base included (except complementary puts base at index 1)
for (const rule of ["analogous","complementary","triadic","split","tetradic","monochromatic"] as const) {
  const p = generatePalette("#4f46e5", rule);
  check(`${rule}: 5 colors`, p.length === 5);
  check(`${rule}: all valid hex`, p.every((c) => /^#[0-9a-f]{6}$/.test(c)));
  check(`${rule}: all unique`, new Set(p).size === 5, p.join(","));
  check(`${rule}: includes base`, p.includes("#4f46e5"), p.join(","));
}
const mono = generatePalette("#808080", "monochromatic");
check("mono grey shares hue", mono.every((c) => hexToHsl(c).s === 0), mono.join(","));
const comp = generatePalette("#ff0000", "complementary");
check("complementary red contains cyan-ish", comp.some((c) => Math.abs(hexToHsl(c).h - 180) < 3), comp.join(","));

// random
const r1 = randomHex();
check("random hex valid", /^#[0-9a-f]{6}$/.test(r1));

// contrast — known WCAG values
check("black/white = 21", approx(contrastRatio("#000000", "#ffffff"), 21, 0.05));
check("same color = 1", approx(contrastRatio("#888888", "#888888"), 1, 0.01));
check("#777 on white ~4.48", approx(contrastRatio("#777777", "#ffffff"), 4.48, 0.05));
check("luminance white = 1", approx(luminance("#ffffff"), 1, 0.01));
check("luminance black = 0", approx(luminance("#000000"), 0, 0.001));
check("best text on dark = white", bestTextOn("#1e293b") === "#ffffff");
check("best text on light = dark", bestTextOn("#f8fafc") === "#111827");

// formats
check("rgb format", formatRgb("#4f46e5") === "rgb(79, 70, 229)");
check("hsl format", formatHsl("#ff0000") === "hsl(0, 100%, 50%)");
check("slugify", slugify("Sunset Glow!") === "sunset-glow");

// exports
const css = exportCssVars(["#111111", "#222222"], "My Palette");
check("css vars contain both", css.includes("--my-palette-1: #111111;") && css.includes("--my-palette-2: #222222;"));
const tw = exportTailwind(["#111111"], "My Palette");
check("tailwind contains key", tw.includes('"my-palette"') && tw.includes('100: "#111111"'));
const js = JSON.parse(exportJson(["#111111"], "Test"));
check("json export parses", js.name === "Test" && js.colors[0].hex === "#111111");
const svg = exportSvg(["#111111", "#222222"], "Test");
check("svg has 2 rects", (svg.match(/<rect/g) || []).length === 2);

// presets
check("10 presets", PRESETS.length === 10);
check("presets valid", PRESETS.every((p) => p.colors.length === 5 && p.colors.every((c) => /^#[0-9a-f]{6}$/.test(c))));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
