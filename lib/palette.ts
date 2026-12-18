// PaletteForge — color math, harmony generation, contrast + export helpers.
// All pure functions, fully client-side. Unit-tested via test-lib.mts.

export type RGB = { r: number; g: number; b: number };
export type HSL = { h: number; s: number; l: number };

export type HarmonyRule =
  | "analogous"
  | "complementary"
  | "triadic"
  | "split"
  | "tetradic"
  | "monochromatic";

export const HARMONY_RULES: { id: HarmonyRule; label: string; hint: string }[] = [
  { id: "analogous", label: "Analogous", hint: "Neighbouring hues — calm, cohesive" },
  { id: "complementary", label: "Complementary", hint: "Opposite hues — bold contrast" },
  { id: "triadic", label: "Triadic", hint: "Three evenly spaced hues — vibrant balance" },
  { id: "split", label: "Split Complementary", hint: "Base + two neighbours of its opposite" },
  { id: "tetradic", label: "Tetradic", hint: "Two complementary pairs — rich & varied" },
  { id: "monochromatic", label: "Monochromatic", hint: "One hue, many lightnesses — elegant" },
];

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function normalizeHex(input: string): string | null {
  let h = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(h)) {
    h = h.split("").map((c) => c + c).join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return ("#" + h.toLowerCase()) as string;
}

export function hexToRgb(hex: string): RGB {
  const n = normalizeHex(hex) ?? "#000000";
  return {
    r: parseInt(n.slice(1, 3), 16),
    g: parseInt(n.slice(3, 5), 16),
    b: parseInt(n.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const p = (v: number) =>
    clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return `#${p(r)}${p(g)}${p(b)}`;
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: Math.round(h * 60) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return {
    r: Math.round(hue(hn + 1 / 3) * 255),
    g: Math.round(hue(hn) * 255),
    b: Math.round(hue(hn - 1 / 3) * 255),
  };
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

export function shiftHue(hsl: HSL, deg: number): HSL {
  return { h: (((hsl.h + deg) % 360) + 360) % 360, s: hsl.s, l: hsl.l };
}

export function withLightness(hsl: HSL, l: number): HSL {
  return { h: hsl.h, s: hsl.s, l: clamp(l, 4, 96) };
}

export function withSaturation(hsl: HSL, s: number): HSL {
  return { h: hsl.h, s: clamp(s, 0, 100), l: hsl.l };
}

/** Generate a 5-color palette from a base hex color + harmony rule. */
export function generatePalette(baseHex: string, rule: HarmonyRule): string[] {
  const base = hexToHsl(baseHex);
  // Derived colors use a clamped working copy so the palette stays vivid
  // and readable; the base slot itself keeps the user's exact hex.
  const s = clamp(base.s, 0, 92);
  const l = clamp(base.l, 32, 68);
  const b: HSL = { h: base.h, s, l };
  const exact = normalizeHex(baseHex) ?? "#000000";
  const hex = (hsl: HSL) => hslToHex(hsl);
  switch (rule) {
    case "analogous":
      return [
        hex(shiftHue(b, -40)),
        hex(shiftHue(b, -20)),
        exact,
        hex(shiftHue(b, 20)),
        hex(shiftHue(b, 40)),
      ];
    case "complementary":
      return [
        hex(withLightness(b, l - 14)),
        exact,
        hex(withLightness(shiftHue(b, 180), l + 6)),
        hex(shiftHue(b, 180)),
        hex(withLightness(shiftHue(b, 180), l - 16)),
      ];
    case "triadic":
      return [
        exact,
        hex(withLightness(shiftHue(b, 120), l + 8)),
        hex(shiftHue(b, 120)),
        hex(withLightness(shiftHue(b, 240), l - 8)),
        hex(shiftHue(b, 240)),
      ];
    case "split":
      return [
        exact,
        hex(withLightness(shiftHue(b, 150), l + 10)),
        hex(shiftHue(b, 150)),
        hex(shiftHue(b, 210)),
        hex(withLightness(shiftHue(b, 210), l - 12)),
      ];
    case "tetradic":
      return [
        exact,
        hex(shiftHue(b, 90)),
        hex(shiftHue(b, 180)),
        hex(shiftHue(b, 270)),
        hex(withLightness(shiftHue(b, 90), l - 18)),
      ];
    case "monochromatic":
      return [
        hex(withLightness(b, l - 28)),
        hex(withLightness(b, l - 14)),
        exact,
        hex(withLightness(b, l + 14)),
        hex(withLightness(b, l + 28)),
      ];
  }
}

export function randomHex(): string {
  const h = Math.floor(Math.random() * 360);
  const s = 55 + Math.floor(Math.random() * 35);
  const l = 42 + Math.floor(Math.random() * 18);
  return hslToHex({ h, s, l });
}

/** WCAG 2.1 relative luminance + contrast ratio. */
export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = luminance(hexA), l2 = luminance(hexB);
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export function bestTextOn(hex: string): "#ffffff" | "#111827" {
  return contrastRatio(hex, "#ffffff") >= contrastRatio(hex, "#111827")
    ? "#ffffff"
    : "#111827";
}

export function formatRgb(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  return `hsl(${h}, ${s}%, ${l}%)`;
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "palette";
}

export function exportCssVars(colors: string[], name: string): string {
  const slug = slugify(name);
  const lines = colors.map((c, i) => `  --${slug}-${i + 1}: ${c};`);
  return `:root {\n${lines.join("\n")}\n}`;
}

export function exportTailwind(colors: string[], name: string): string {
  const slug = slugify(name);
  const entries = colors
    .map((c, i) => `        ${100 * (i + 1)}: "${c}",`)
    .join("\n");
  return `// tailwind.config.js — theme.extend.colors\n"${slug}": {\n${entries}\n      },`;
}

export function exportJson(colors: string[], name: string): string {
  return JSON.stringify(
    {
      name,
      colors: colors.map((hex, i) => ({
        name: `color-${i + 1}`,
        hex,
        rgb: formatRgb(hex),
        hsl: formatHsl(hex),
      })),
    },
    null,
    2
  );
}

export function exportSvg(colors: string[], name: string): string {
  const w = 100;
  const rects = colors
    .map(
      (c, i) =>
        `<rect x="${i * w}" y="0" width="${w}" height="120" fill="${c}"/><text x="${i * w + 50}" y="145" font-family="monospace" font-size="13" text-anchor="middle" fill="#334155">${c}</text>`
    )
    .join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${colors.length * w}" height="160" role="img" aria-label="${name} palette">\n  <title>${name}</title>\n  ${rects}\n</svg>`;
}

export interface Preset {
  name: string;
  colors: string[];
}

export const PRESETS: Preset[] = [
  { name: "Sunset Glow", colors: ["#ff6b35", "#f7c548", "#ef476f", "#8e2de2", "#2d4059"] },
  { name: "Ocean Deep", colors: ["#03045e", "#0077b6", "#00b4d8", "#90e0ef", "#caf0f8"] },
  { name: "Forest Calm", colors: ["#1b4332", "#2d6a4f", "#40916c", "#95d5b2", "#d8f3dc"] },
  { name: "Berry Sorbet", colors: ["#5f0f40", "#9a031e", "#fb8b24", "#e36414", "#0f4c5c"] },
  { name: "Nordic Mist", colors: ["#2e3440", "#4c566a", "#88c0d0", "#a3be8c", "#eceff4"] },
  { name: "Candy Pop", colors: ["#ff5d8f", "#ff97b7", "#ffc2d4", "#a5dee5", "#6c63ff"] },
  { name: "Desert Dusk", colors: ["#3d2c2e", "#886f68", "#c08552", "#e8b4a0", "#f3e9dc"] },
  { name: "Neon Night", colors: ["#0f0f1a", "#7b2ff7", "#00e5ff", "#39ff14", "#ff2e88"] },
  { name: "Citrus Fresh", colors: ["#386641", "#6a994e", "#a7c957", "#f2e8cf", "#bc4749"] },
  { name: "Slate & Gold", colors: ["#0f172a", "#334155", "#64748b", "#cbd5e1", "#d97706"] },
];

export interface SavedPalette {
  name: string;
  colors: string[];
  rule: HarmonyRule;
  savedAt: number;
}

export function paletteName(colors: string[]): string {
  return colors.map((c) => c.replace("#", "")).join("-").slice(0, 24);
}
