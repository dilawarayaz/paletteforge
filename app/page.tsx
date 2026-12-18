"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  HARMONY_RULES,
  HarmonyRule,
  PRESETS,
  SavedPalette,
  bestTextOn,
  contrastRatio,
  exportCssVars,
  exportJson,
  exportSvg,
  exportTailwind,
  formatHsl,
  formatRgb,
  generatePalette,
  normalizeHex,
  randomHex,
} from "../lib/palette";

const LS_SAVED = "paletteforge:saved";
const LS_LAST = "paletteforge:last";

type ExportTab = "css" | "tailwind" | "json" | "svg";

function download(filename: string, text: string, mime = "text/plain") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [base, setBase] = useState("#4f46e5");
  const [baseInput, setBaseInput] = useState("#4f46e5");
  const [baseError, setBaseError] = useState("");
  const [rule, setRule] = useState<HarmonyRule>("analogous");
  const [colors, setColors] = useState<string[]>(() => generatePalette("#4f46e5", "analogous"));
  const [locked, setLocked] = useState<boolean[]>([false, false, false, false, false]);
  const [selected, setSelected] = useState(0);
  const [exportTab, setExportTab] = useState<ExportTab>("css");
  const [saved, setSaved] = useState<SavedPalette[]>([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_SAVED);
      if (raw) setSaved(JSON.parse(raw));
      const last = localStorage.getItem(LS_LAST);
      if (last) {
        const parsed = JSON.parse(last) as { colors: string[]; base: string; rule: HarmonyRule };
        if (Array.isArray(parsed.colors) && parsed.colors.length === 5) {
          setColors(parsed.colors);
          setBase(parsed.base);
          setBaseInput(parsed.base);
          setRule(parsed.rule);
        }
      }
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LAST, JSON.stringify({ colors, base, rule }));
    } catch {
      /* storage full / unavailable */
    }
  }, [colors, base, rule]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 1800);
  }, []);

  const copyText = useCallback(
    async (text: string, msg: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(msg);
      } catch {
        showToast("Copy failed — select and copy manually");
      }
    },
    [showToast]
  );

  const applyBase = useCallback(
    (hex: string, nextRule: HarmonyRule = rule) => {
      const n = normalizeHex(hex);
      if (!n) {
        setBaseError("Enter a valid hex color, e.g. #4f46e5");
        return false;
      }
      setBaseError("");
      setBase(n);
      setBaseInput(n);
      setColors(generatePalette(n, nextRule));
      setLocked([false, false, false, false, false]);
      return true;
    },
    [rule]
  );

  const changeRule = useCallback(
    (next: HarmonyRule) => {
      setRule(next);
      setColors(generatePalette(base, next));
      setLocked([false, false, false, false, false]);
    },
    [base]
  );

  const shuffle = useCallback(() => {
    const newBase = randomHex();
    const fresh = generatePalette(newBase, rule);
    setBase(newBase);
    setBaseInput(newBase);
    setColors(fresh.map((c, i) => (locked[i] ? colors[i] : c)));
  }, [rule, locked, colors]);

  const randomizeBase = useCallback(() => {
    applyBase(randomHex());
  }, [applyBase]);

  const toggleLock = useCallback((i: number) => {
    setLocked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  }, []);

  const loadPreset = useCallback((p: (typeof PRESETS)[number]) => {
    setColors([...p.colors]);
    setBase(p.colors[0]);
    setBaseInput(p.colors[0]);
    setLocked([false, false, false, false, false]);
    showToast(`Loaded preset “${p.name}”`);
  }, [showToast]);

  const saveCurrent = useCallback(() => {
    const entry: SavedPalette = {
      name: `Palette ${saved.length + 1} · ${rule}`,
      colors: [...colors],
      rule,
      savedAt: Date.now(),
    };
    const next = [entry, ...saved].slice(0, 12);
    setSaved(next);
    try {
      localStorage.setItem(LS_SAVED, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    showToast("Palette saved");
  }, [colors, rule, saved, showToast]);

  const deleteSaved = useCallback(
    (idx: number) => {
      const next = saved.filter((_, i) => i !== idx);
      setSaved(next);
      try {
        localStorage.setItem(LS_SAVED, JSON.stringify(next));
      } catch {
        /* ignore */
      }
    },
    [saved]
  );

  const paletteName = useMemo(
    () => `${rule} palette ${colors.map((c) => c.slice(1)).join("-")}`,
    [rule, colors]
  );

  const exportText = useMemo(() => {
    switch (exportTab) {
      case "css":
        return exportCssVars(colors, paletteName);
      case "tailwind":
        return exportTailwind(colors, paletteName);
      case "json":
        return exportJson(colors, paletteName);
      case "svg":
        return exportSvg(colors, paletteName);
    }
  }, [exportTab, colors, paletteName]);

  const sel = colors[selected] ?? "#000000";
  const selText = bestTextOn(sel);

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white">
                  P
                </span>
                <h1 className="text-3xl font-black tracking-tight text-slate-900">
                  PaletteForge
                </h1>
              </div>
              <p className="mt-2 max-w-2xl text-slate-600">
                Generate beautiful, harmonious color palettes in one click — then
                export them as CSS variables, a Tailwind config, JSON or SVG.
                Free, no sign-up, nothing uploaded.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={shuffle}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-700"
              >
                🔀 Shuffle palette
              </button>
              <button
                onClick={saveCurrent}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                ♥ Save palette
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Controls */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-end gap-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Base color
              </span>
              <span className="flex items-center gap-2">
                <input
                  type="color"
                  value={base}
                  onChange={(e) => applyBase(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
                  aria-label="Pick a base color"
                />
                <input
                  type="text"
                  value={baseInput}
                  onChange={(e) => {
                    setBaseInput(e.target.value);
                    if (normalizeHex(e.target.value)) setBaseError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") applyBase(baseInput);
                  }}
                  onBlur={() => applyBase(baseInput)}
                  className="w-28 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase"
                  aria-label="Base color hex value"
                  spellCheck={false}
                />
              </span>
              {baseError && (
                <span className="mt-1 block text-xs text-red-600">{baseError}</span>
              )}
            </label>
            <button
              onClick={randomizeBase}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              🎲 Random base
            </button>
            <div className="min-w-0 flex-1">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Harmony rule
              </span>
              <div className="flex flex-wrap gap-2">
                {HARMONY_RULES.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => changeRule(r.id)}
                    title={r.hint}
                    className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                      rule === r.id
                        ? "bg-indigo-600 text-white"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {HARMONY_RULES.find((r) => r.id === rule)?.hint}
              </p>
            </div>
          </div>
        </section>

        {/* Palette strip */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex h-56 flex-col sm:h-64 sm:flex-row">
            {colors.map((c, i) => {
              const text = bestTextOn(c);
              const ratioW = contrastRatio(c, "#ffffff");
              const ratioD = contrastRatio(c, "#111827");
              return (
                <button
                  key={`${i}-${c}`}
                  onClick={() => {
                    setSelected(i);
                    copyText(c, `Copied ${c}`);
                  }}
                  onDoubleClick={(e) => e.preventDefault()}
                  className="group relative flex-1 px-4 py-3 text-left transition-all focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-600"
                  style={{ backgroundColor: c, color: text }}
                  title={`Click to copy ${c} — click the lock to keep it when shuffling`}
                >
                  <span className="block font-mono text-base font-bold uppercase sm:text-lg">
                    {c}
                  </span>
                  <span className="mt-1 block text-xs opacity-80">
                    {formatRgb(c)}
                  </span>
                  <span className="mt-3 hidden flex-wrap gap-1 sm:flex">
                    <span className="rounded-full bg-black/20 px-2 py-0.5 text-[11px] font-semibold">
                      on white {ratioW.toFixed(2)}:1
                    </span>
                    <span className="rounded-full bg-black/20 px-2 py-0.5 text-[11px] font-semibold">
                      on dark {ratioD.toFixed(2)}:1
                    </span>
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold opacity-0 transition-opacity group-hover:opacity-100">
                    Click to copy
                  </span>
                  <span
                    role="button"
                    aria-label={locked[i] ? `Unlock color ${i + 1}` : `Lock color ${i + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLock(i);
                    }}
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-base hover:bg-black/40"
                  >
                    {locked[i] ? "🔒" : "🔓"}
                  </span>
                  {selected === i && (
                    <span className="absolute left-3 top-3 rounded-full bg-black/25 px-2 py-0.5 text-[11px] font-bold">
                      SELECTED
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
            Click any swatch to copy its hex code · 🔒 locks a color so Shuffle
            keeps it · select a swatch to see its details below.
          </p>
        </section>

        {/* Selected color details */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center gap-4">
            <span
              className="h-16 w-16 shrink-0 rounded-xl border border-slate-200"
              style={{ backgroundColor: sel }}
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-slate-900">
                Color {selected + 1} of 5
              </h2>
              <p className="text-sm text-slate-500">
                Best text on this color:{" "}
                <span className="font-semibold" style={{ color: selText === "#ffffff" ? "#475569" : "#111827" }}>
                  {selText === "#ffffff" ? "white" : "near-black"}
                </span>{" "}
                · contrast vs white {contrastRatio(sel, "#ffffff").toFixed(2)}:1
                {contrastRatio(sel, "#ffffff") >= 4.5 ? " (passes AA)" : " (below AA)"} · vs
                dark {contrastRatio(sel, "#111827").toFixed(2)}:1
                {contrastRatio(sel, "#111827") >= 4.5 ? " (passes AA)" : " (below AA)"}
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {[
              { label: "HEX", value: sel },
              { label: "RGB", value: formatRgb(sel) },
              { label: "HSL", value: formatHsl(sel) },
            ].map((f) => (
              <button
                key={f.label}
                onClick={() => copyText(f.value, `Copied ${f.value}`)}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left hover:bg-slate-100"
              >
                <span>
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {f.label}
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-800">
                    {f.value}
                  </span>
                </span>
                <span className="text-xs font-semibold text-indigo-600">Copy</span>
              </button>
            ))}
          </div>
        </section>

        {/* Export */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">Export your palette</h2>
            <div className="flex gap-2">
              <button
                onClick={() => copyText(exportText, "Export code copied")}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Copy code
              </button>
              <button
                onClick={() =>
                  download(
                    exportTab === "css"
                      ? "palette.css"
                      : exportTab === "tailwind"
                        ? "palette-tailwind.txt"
                        : exportTab === "json"
                          ? "palette.json"
                          : "palette.svg",
                    exportText,
                    exportTab === "svg" ? "image/svg+xml" : "text/plain"
                  )
                }
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Download
              </button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                ["css", "CSS variables"],
                ["tailwind", "Tailwind config"],
                ["json", "JSON"],
                ["svg", "SVG swatch"],
              ] as [ExportTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setExportTab(id)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                  exportTab === id
                    ? "bg-slate-900 text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <pre className="mt-3 overflow-auto rounded-xl bg-slate-900 p-4 font-mono text-[13px] leading-relaxed text-slate-100">
            {exportText}
          </pre>
        </section>

        {/* Presets */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-lg font-bold text-slate-900">Curated presets</h2>
          <p className="mt-1 text-sm text-slate-500">
            Ten ready-made palettes — click one to load it, then tweak the base
            color or harmony rule.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => loadPreset(p)}
                className="overflow-hidden rounded-xl border border-slate-200 text-left hover:border-indigo-400 hover:shadow"
              >
                <span className="flex h-16">
                  {p.colors.map((c) => (
                    <span key={c} className="flex-1" style={{ backgroundColor: c }} />
                  ))}
                </span>
                <span className="block px-3 py-2 text-sm font-semibold text-slate-800">
                  {p.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Saved palettes */}
        {saved.length > 0 && (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-lg font-bold text-slate-900">Your saved palettes</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {saved.map((s, idx) => (
                <div
                  key={`${s.savedAt}-${idx}`}
                  className="overflow-hidden rounded-xl border border-slate-200"
                >
                  <button
                    onClick={() => {
                      setColors([...s.colors]);
                      setBase(s.colors[0]);
                      setBaseInput(s.colors[0]);
                      setRule(s.rule);
                      setLocked([false, false, false, false, false]);
                      showToast(`Loaded ${s.name}`);
                    }}
                    className="block w-full text-left"
                  >
                    <span className="flex h-14">
                      {s.colors.map((c) => (
                        <span key={c} className="flex-1" style={{ backgroundColor: c }} />
                      ))}
                    </span>
                    <span className="block px-3 py-2 text-sm font-semibold text-slate-800">
                      {s.name}
                    </span>
                  </button>
                  <button
                    onClick={() => deleteSaved(idx)}
                    className="w-full border-t border-slate-100 px-3 py-1.5 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* How it works */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-lg font-bold text-slate-900">How color harmony works</h2>
          <div className="mt-3 grid gap-4 text-sm leading-relaxed text-slate-600 md:grid-cols-2">
            <div>
              <p className="font-semibold text-slate-800">🎨 Analogous</p>
              <p>
                Colors sitting next to each other on the color wheel. Calm and
                cohesive — great for backgrounds and UI themes.
              </p>
              <p className="mt-2 font-semibold text-slate-800">⚡ Complementary</p>
              <p>
                Two opposite hues. Maximum contrast — use one as the star and the
                other sparingly for accents and calls to action.
              </p>
              <p className="mt-2 font-semibold text-slate-800">🔺 Triadic</p>
              <p>
                Three hues evenly spaced around the wheel. Vibrant yet balanced —
                a classic pick for playful brands and illustrations.
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-800">✂️ Split complementary</p>
              <p>
                A base color plus the two hues beside its opposite. Strong contrast
                with less tension than a straight complementary pair.
              </p>
              <p className="mt-2 font-semibold text-slate-800">⬛ Tetradic</p>
              <p>
                Two complementary pairs. Rich and varied — let one color dominate
                and use the rest as supporting accents.
              </p>
              <p className="mt-2 font-semibold text-slate-800">🌗 Monochromatic</p>
              <p>
                One hue in different lightnesses. The safest, most elegant choice —
                perfect for minimal, professional designs.
              </p>
            </div>
          </div>
          <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
            Contrast ratios use the WCAG 2.1 formula. AA requires 4.5:1 for normal
            text. Your palette is generated and stored entirely in your browser —
            nothing is uploaded.
          </p>
        </section>

        <footer className="mt-8 border-t border-slate-200 py-6 text-center text-xs text-slate-500">
          PaletteForge — built with Next.js, TypeScript &amp; Tailwind CSS ·{" "}
          <a
            className="font-semibold text-indigo-600 hover:underline"
            href="https://github.com/dilawarayaz/paletteforge"
            target="_blank"
            rel="noreferrer"
          >
            View source on GitHub
          </a>
        </footer>
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
    </main>
  );
}
