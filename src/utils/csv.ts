import type { WellAssignment, PrimerPair, Sample, ReactionSetup, MastermixResult } from '../types';
import { ALL_WELL_IDS, parseWellId } from './wells';
import { getColor } from './colors';

// ---- Color conversion helpers ----

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

function colorToRgbString(color: string): string {
  if (color.startsWith('#')) {
    const [r, g, b] = hexToRgb(color);
    return `"RGB(${r},${g},${b})"`;
  }
  const match = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (match) {
    const [r, g, b] = hslToRgb(parseInt(match[1]), parseInt(match[2]), parseInt(match[3]));
    return `"RGB(${r},${g},${b})"`;
  }
  return '"RGB(0,0,0)"';
}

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

/** Generate QuantStudio/Applied Biosystems sample setup file */
export function generateQuantStudioCSV(
  wells: Record<string, WellAssignment>,
  primers: PrimerPair[],
  samples: Sample[],
): string {
  const d = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n: number) => String(n).padStart(2, '0');
  const dateStr = `${days[d.getUTCDay()]} ${months[d.getUTCMonth()]} ${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC ${d.getUTCFullYear()}`;

  const primerMap = new Map(primers.map((p, i) => [p.id, { primer: p, index: i }]));
  const sampleMap = new Map(samples.map((s, i) => [s.id, { sample: s, index: i }]));

  const lines: string[] = [];
  lines.push('* Block Type = 96-Well 0.1-mL Block');
  lines.push(`* Date Created = ${dateStr}`);
  lines.push('* Passive Reference = ROX');
  lines.push('* Barcode = ');
  lines.push('');
  lines.push('[Sample Setup]');
  lines.push(['Well', 'Well Position', 'Sample Name', 'Sample Color', 'Biogroup Name', 'Biogroup Color', 'Target Name', 'Target Color', 'Task', 'Reporter', 'Quencher', 'Quantity', 'Comments'].join('\t'));

  let wellNum = 0;
  for (const wellId of ALL_WELL_IDS) {
    wellNum++;
    const w = wells[wellId];
    if (!w || (!w.sampleId && !w.primerPairId)) continue;

    const sampleEntry = w.sampleId ? sampleMap.get(w.sampleId) : null;
    const primerEntry = w.primerPairId ? primerMap.get(w.primerPairId) : null;

    const sampleName = sampleEntry?.sample.name ?? '';
    const sampleColorRgb = sampleEntry ? colorToRgbString(getColor(sampleEntry.sample.id, sampleEntry.index + 8)) : '';
    const targetName = primerEntry?.primer.name ?? '';
    const targetColorRgb = primerEntry ? colorToRgbString(getColor(primerEntry.primer.id, primerEntry.index)) : '';

    lines.push([wellNum, wellId, sampleName, sampleColorRgb, '', '', targetName, targetColorRgb, 'UNKNOWN', 'SYBR', '', '', ''].join('\t'));
  }

  return lines.join('\n');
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
