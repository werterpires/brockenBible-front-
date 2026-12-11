/** Hebrew Unicode block (U+0590-U+05FF). Same convention as ExegeticalDrawerComponent / OriginalsOnVersesComponent. */
const HEBREW_REGEX = /[֐-׿]/;

export function isHebrewText(text?: string | null): boolean {
  if (!text) return false;
  return HEBREW_REGEX.test(text);
}

/** Width (0-100) of a progress bar relative to the highest value in the list; guards max <= 0. */
export function relativeWidth(value: number, max: number): number {
  if (!max || max <= 0 || !value || value <= 0) return 0;
  return Math.min(100, (value / max) * 100);
}
