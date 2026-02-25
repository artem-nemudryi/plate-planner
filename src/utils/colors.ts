/** Distinct hues for each palette entry — spread around the color wheel */
export const PALETTE_HUES = [214, 355, 142, 270, 28, 185, 316, 45, 196, 11];
export const PALETTE_COUNT = PALETTE_HUES.length;

function getHue(colorIndex: number): number {
  return PALETTE_HUES[colorIndex % PALETTE_COUNT];
}

/** Base color swatch for the variable header */
export function getVariableColor(colorIndex: number): string {
  return `hsl(${getHue(colorIndex)}, 45%, 75%)`;
}

/** Very light tinted background for variable panel headers */
export function getVariableBgColor(colorIndex: number): string {
  return `hsl(${getHue(colorIndex)}, 40%, 96%)`;
}

/** Dark text color in the variable's hue — readable on any pastel background */
export function getVariableTextColor(colorIndex: number): string {
  return `hsl(${getHue(colorIndex)}, 40%, 32%)`;
}

/** Pastel fill for a specific value — higher index = more saturated.
 *  Saturation rises 15% → 65%; lightness gently falls 92% → 78%. */
export function getValueColor(
  colorIndex: number,
  valueIndex: number,
  totalValues: number,
): string {
  const hue = getHue(colorIndex);
  const n = Math.max(totalValues, 1);
  const t = n === 1 ? 0.5 : 1 - valueIndex / (n - 1);
  const saturation = 15 + t * 50;
  const lightness  = 92 - t * 14;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}
