export type Theme = "gaming" | "fashion";
export function resolveTheme(value?: string): Theme {
  if (!value || value === "gaming") return "gaming";
  if (value === "fashion") return "fashion";
  throw new Error("POODVIN_THEME must be gaming or fashion");
}
// Next config freezes this public, non-secret selector at build time.
export const theme = resolveTheme(process.env.NEXT_PUBLIC_POODVIN_THEME ?? process.env.POODVIN_THEME);
export const isFashion = theme === "fashion";
export const themeStorageKey = (key: string, selected: Theme = theme) =>
  selected === "fashion" ? key + ":fashion" : key;
export const themeHero = isFashion ? "/images/fashion/hero-women.webp" : "/images/hero.webp";
export const themeAccountImage = isFashion ? "/images/fashion/hero-accessories.webp" : "/images/console.webp";
export const fashionModeKey = "poodvin-fashion-mode-v1";
