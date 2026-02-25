export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export type RowLetter = (typeof ROWS)[number];
export type PlateFormat = 6 | 12 | 24 | 48 | 96;

export const PLATE_FORMATS: PlateFormat[] = [6, 12, 24, 48, 96];

export const PLATE_CONFIGS: Record<PlateFormat, { rows: string[]; cols: number[] }> = {
  6:  { rows: ['A', 'B'],                                 cols: [1, 2, 3] },
  12: { rows: ['A', 'B', 'C'],                            cols: [1, 2, 3, 4] },
  24: { rows: ['A', 'B', 'C', 'D'],                       cols: [1, 2, 3, 4, 5, 6] },
  48: { rows: ['A', 'B', 'C', 'D', 'E', 'F'],            cols: [1, 2, 3, 4, 5, 6, 7, 8] },
  96: { rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], cols: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
};

export function getPlateLayout(format: PlateFormat): { rows: string[]; cols: number[]; wellIds: string[] } {
  const { rows, cols } = PLATE_CONFIGS[format];
  const wellIds: string[] = [];
  for (const row of rows) for (const col of cols) wellIds.push(`${row}${col}`);
  return { rows, cols, wellIds };
}

/** Generate all 96 well IDs in row-major order: A1, A2, ..., H12 */
export function generateWellIds(): string[] {
  const ids: string[] = [];
  for (const row of ROWS) {
    for (const col of COLS) {
      ids.push(`${row}${col}`);
    }
  }
  return ids;
}

export const ALL_WELL_IDS = generateWellIds();

/** Parse well ID into row letter and column number */
export function parseWellId(wellId: string): { row: string; col: number } {
  const row = wellId.charAt(0);
  const col = parseInt(wellId.slice(1), 10);
  return { row, col };
}

/** Get row index (0-based) from well ID */
export function rowIndex(wellId: string): number {
  return ROWS.indexOf(wellId.charAt(0) as RowLetter);
}

/** Get column index (0-based) from well ID */
export function colIndex(wellId: string): number {
  return parseInt(wellId.slice(1), 10) - 1;
}

/** Get all well IDs in the same row */
export function getRowWells(wellId: string): string[] {
  const row = wellId.charAt(0);
  return COLS.map((col) => `${row}${col}`);
}

/** Get all well IDs in the same column */
export function getColWells(wellId: string): string[] {
  const col = wellId.slice(1);
  return ROWS.map((row) => `${row}${col}`);
}

/** Get all well IDs within a rectangular region defined by two corner wells.
 *  Works for any plate format since rowIndex/colIndex use the global ROWS/COLS arrays
 *  which are a superset of all format rows/cols. */
export function getWellsInRect(startWellId: string, endWellId: string): string[] {
  const r1 = rowIndex(startWellId), r2 = rowIndex(endWellId);
  const c1 = colIndex(startWellId), c2 = colIndex(endWellId);
  const minR = Math.min(r1, r2), maxR = Math.max(r1, r2);
  const minC = Math.min(c1, c2), maxC = Math.max(c1, c2);
  const wells: string[] = [];
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      wells.push(`${ROWS[r]}${COLS[c]}`);
    }
  }
  return wells;
}
