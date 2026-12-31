import { normalizeHex } from "@/lib/color";

type Triple = [number, number, number];

const WHITE = "#ffffff";
const BLACK = "#0a0a0a";
const DARK_CARD = "#171717";
const ICON_CONTRAST = 3;
const TEXT_CONTRAST = 4.5;

const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toGamma = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);

function linearRgb(hex: string): Triple {
  return [1, 3, 5].map((start) => toLinear(parseInt(hex.slice(start, start + 2), 16) / 255)) as Triple;
}

function toOklch(hex: string): Triple {
  const [red, green, blue] = linearRgb(hex);
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, b), Math.atan2(b, a)];
}

function fromOklch([lightness, chroma, hue]: Triple): string {
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];

  if (chroma > 0.002 && rgb.some((value) => value < -0.001 || value > 1.001)) return fromOklch([lightness, chroma - 0.002, hue]);

  return `#${rgb.map((value) => Math.round(toGamma(Math.min(1, Math.max(0, value))) * 255).toString(16).padStart(2, "0")).join("")}`;
}

function luminance(hex: string): number {
  const [red, green, blue] = linearRgb(hex);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function readableOn(background: string, color: string, minimum: number): string {
  const [lightness, chroma, hue] = toOklch(color);
  const step = luminance(background) > 0.18 ? -0.01 : 0.01;
  let result = color;

  for (let next = lightness; contrast(result, background) < minimum && next >= 0 && next <= 1; next += step) result = fromOklch([next, chroma, hue]);

  return result;
}

const textOn = (color: string) => (contrast(WHITE, color) >= TEXT_CONTRAST ? WHITE : BLACK);

function palette(color: string, background: string, softLightness: number, softChroma: number): Record<string, string> {
  const [, chroma, hue] = toOklch(color);
  const brand = readableOn(background, color, ICON_CONTRAST);
  const primary = readableOn(background, color, TEXT_CONTRAST);
  const soft = fromOklch([softLightness, Math.min(chroma, softChroma), hue]);

  return {
    "--brand": brand,
    "--brand-foreground": textOn(brand),
    "--brand-soft": soft,
    "--brand-deep": readableOn(soft, color, TEXT_CONTRAST),
    "--primary": primary,
    "--primary-foreground": textOn(primary),
    "--chart-1": brand,
  };
}

export function brandThemes(value: string | null): { light: Record<string, string>; dark: Record<string, string> } | null {
  const color = value ? normalizeHex(value) : null;
  if (!color) return null;

  return { light: palette(color, WHITE, 0.96, 0.04), dark: palette(color, DARK_CARD, 0.27, 0.06) };
}

export function brandCss(value: string | null): string | null {
  const themes = brandThemes(value);
  if (!themes) return null;

  const rule = (selector: string, variables: Record<string, string>) => `${selector}{${Object.entries(variables).map(([name, color]) => `${name}:${color}`).join(";")}}`;

  return rule("html:root", themes.light) + rule("html:root.dark", themes.dark);
}
