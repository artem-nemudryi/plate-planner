import type { WellAssignment, Variable } from '../types';
import { parseWellId } from './wells';

/** Escape a CSV field */
function csvEscape(str: string): string {
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Generate plate map CSV: Well, Row, Col, Var1, Var2, ... */
export function exportPlateMapCSV(
  wells: Record<string, WellAssignment>,
  variables: Variable[],
  wellIds: string[],
): string {
  // Build value lookup maps
  const valueMaps = new Map<string, Map<string, string>>();
  for (const variable of variables) {
    const m = new Map(variable.values.map((v) => [v.id, v.label]));
    valueMaps.set(variable.id, m);
  }

  const header = ['Well', 'Row', 'Col', ...variables.map((v) => csvEscape(v.name))].join(',');
  const rows = [header];

  for (const wellId of wellIds) {
    const { row, col } = parseWellId(wellId);
    const w = wells[wellId];
    const varCols = variables.map((v) => {
      const valueId = w?.values?.[v.id];
      const label = valueId ? (valueMaps.get(v.id)?.get(valueId) ?? '') : '';
      return csvEscape(label);
    });
    rows.push([wellId, row, col, ...varCols].join(','));
  }

  return rows.join('\n');
}

/** Trigger CSV file download */
export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
