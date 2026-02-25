import type { WellAssignment, PrimerPair, Sample, ReactionSetup, MastermixResult } from '../types';
import { ALL_WELL_IDS, parseWellId } from './wells';

/** Generate plate map CSV string */
export function exportPlateMapCSV(
  wells: Record<string, WellAssignment>,
  primers: PrimerPair[],
  samples: Sample[],
  _setups: ReactionSetup[],
): string {
  const primerMap = new Map(primers.map((p) => [p.id, p]));
  const sampleMap = new Map(samples.map((s) => [s.id, s.name]));

  const rows = [['Well', 'Row', 'Column', 'Primer Pair', 'Fwd Primer ID', 'Rev Primer ID', 'Sample'].join(',')];
  for (const wellId of ALL_WELL_IDS) {
    const { row, col } = parseWellId(wellId);
    const w = wells[wellId];
    const primer = w?.primerPairId ? primerMap.get(w.primerPairId) : null;
    const primerName = primer ? primer.name : '';
    const fwdId = primer ? primer.fwdPrimerId : '';
    const revId = primer ? primer.revPrimerId : '';
    const sample = w?.sampleId ? sampleMap.get(w.sampleId) ?? '' : '';
    rows.push([wellId, row, col, csvEscape(primerName), csvEscape(fwdId), csvEscape(revId), csvEscape(sample)].join(','));
  }
  return rows.join('\n');
}

/** Generate mastermix CSV string */
export function exportMastermixCSV(results: MastermixResult[]): string {
  const rows = [
    ['Primer Pair', 'Component', 'Per Reaction (µL)', 'Total (µL)', 'Wells', 'Extra', 'Total Reactions'].join(','),
  ];
  for (const r of results) {
    for (const c of r.components) {
      rows.push(
        [
          csvEscape(r.primerPairName),
          csvEscape(c.componentName),
          c.perReactionUL.toFixed(2),
          c.totalUL.toFixed(2),
          r.wellCount,
          r.extraReactions,
          r.totalReactions,
        ].join(','),
      );
    }
  }
  return rows.join('\n');
}

/** Escape a CSV field */
function csvEscape(str: string): string {
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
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
