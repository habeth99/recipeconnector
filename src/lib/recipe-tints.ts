export const RECIPE_TINTS = [
  "#E8CDB5",
  "#EFDDB0",
  "#E9C4B2",
  "#E8DEC4",
  "#E3CFB4",
  "#D8DCC0",
] as const;

export const RECIPE_TINT_DARK = "#5A4636";

export function tintFor(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return RECIPE_TINTS[Math.abs(hash) % RECIPE_TINTS.length];
}
