import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PaletteForge — Color Palette Generator & Exporter",
  description:
    "Generate beautiful, harmonious color palettes from any base color — analogous, complementary, triadic, split, tetradic or monochromatic — with WCAG contrast info and one-click export to CSS, Tailwind, JSON or SVG. Free, no sign-up, 100% client-side.",
  keywords: [
    "color palette generator",
    "palette generator",
    "color scheme generator",
    "color harmony",
    "css variables",
    "tailwind colors",
    "wcag contrast",
    "color picker",
    "design tools",
    "brand colors",
  ],
  openGraph: {
    title: "PaletteForge — Color Palette Generator & Exporter",
    description:
      "One click, five harmonious colors — with contrast ratios and export to CSS, Tailwind, JSON or SVG. Free, no sign-up, nothing uploaded.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
