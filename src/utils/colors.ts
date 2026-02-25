/** Simple hash function for strings */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/** Generate a deterministic HSL color from an ID string.
 *  Fixed saturation and lightness for readability on white backgrounds. */
export function colorFromId(id: string): string {
  const hue = hashString(id) % 360;
  return `hsl(${hue}, 70%, 45%)`;
}

/** Lighter background version of the color */
export function bgColorFromId(id: string): string {
  const hue = hashString(id) % 360;
  return `hsl(${hue}, 70%, 92%)`;
}

/** Predefined palette for first few items (more distinct) */
const PALETTE = [
  '#2563eb', // blue
  '#dc2626', // red
  '#16a34a', // green
  '#9333ea', // purple
  '#ea580c', // orange
  '#0891b2', // cyan
  '#be185d', // pink
  '#854d0e', // yellow-brown
];

/** Get a color from palette if index is small, otherwise hash-based */
export function getColor(id: string, index?: number): string {
  if (index !== undefined && index < PALETTE.length) {
    return PALETTE[index];
  }
  return colorFromId(id);
}

/** Get a light background color for palette colors */
export function getBgColor(id: string, index?: number): string {
  if (index !== undefined && index < PALETTE.length) {
    return PALETTE[index] + '18'; // ~10% opacity hex suffix
  }
  return bgColorFromId(id);
}
