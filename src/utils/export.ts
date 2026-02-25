import type { ProjectMeta, WellAssignment, PrimerPair, Sample, MastermixResult } from '../types';
import { ALL_WELL_IDS } from './wells';

export function generateLabRecord(
  meta: ProjectMeta,
  wells: Record<string, WellAssignment>,
  primers: PrimerPair[],
  samples: Sample[],
  mastermixResults: MastermixResult[],
): string {
  const today = new Date().toISOString().slice(0, 10);
  const primerMap = new Map(primers.map((p) => [p.id, p.name]));
  const sampleMap = new Map(samples.map((s) => [s.id, s.name]));

  const assignedCount = ALL_WELL_IDS.filter(
    (id) => wells[id].primerPairId || wells[id].sampleId,
  ).length;

  const usedPrimers = new Set<string>();
  const usedSamples = new Set<string>();
  for (const w of Object.values(wells)) {
    if (w.primerPairId) usedPrimers.add(w.primerPairId);
    if (w.sampleId) usedSamples.add(w.sampleId);
  }

  const lines: string[] = [];
  lines.push(`Date: ${today}`);
  lines.push(`Project: ${meta.projectName || '—'}`);
  lines.push(`Experiment: ${meta.experimentName || '—'}`);
  lines.push(`Operator: ${meta.operator || '—'}`);
  lines.push(`Description: ${meta.description || '—'}`);
  lines.push('');
  lines.push('Plate Summary:');
  lines.push(`  Total assigned wells: ${assignedCount} / 96`);
  lines.push(`  Primer pairs: ${[...usedPrimers].map((id) => primerMap.get(id) ?? id).join(', ') || 'none'}`);
  lines.push(`  Samples: ${[...usedSamples].map((id) => sampleMap.get(id) ?? id).join(', ') || 'none'}`);

  if (mastermixResults.length > 0) {
    lines.push('');
    lines.push('Mastermix per Primer Pair:');
    for (const r of mastermixResults) {
      lines.push('');
      lines.push(`  ${r.primerPairName} (${r.wellCount} wells + ${r.extraReactions} extra = ${r.totalReactions} rxns)`);
      lines.push(`  ${'Component'.padEnd(30)} ${'Per rxn (µL)'.padStart(14)} ${'Total (µL)'.padStart(12)}`);
      lines.push(`  ${'-'.repeat(30)} ${'-'.repeat(14)} ${'-'.repeat(12)}`);
      for (const c of r.components) {
        const name = c.isWaterToVolume ? `${c.componentName} (to vol)` : c.componentName;
        lines.push(
          `  ${name.padEnd(30)} ${c.perReactionUL.toFixed(2).padStart(14)} ${c.totalUL.toFixed(2).padStart(12)}`,
        );
      }
      const totalPerRxn = r.components.reduce((s, c) => s + c.perReactionUL, 0);
      const totalTotal = r.components.reduce((s, c) => s + c.totalUL, 0);
      lines.push(`  ${'Total'.padEnd(30)} ${totalPerRxn.toFixed(2).padStart(14)} ${totalTotal.toFixed(2).padStart(12)}`);
      if (r.warnings.length > 0) {
        for (const w of r.warnings) {
          lines.push(`  WARNING: ${w}`);
        }
      }
    }
  }

  return lines.join('\n');
}

export function generateLabRecordTSV(
  meta: ProjectMeta,
  wells: Record<string, WellAssignment>,
  primers: PrimerPair[],
  samples: Sample[],
  mastermixResults: MastermixResult[],
): string {
  const today = new Date().toISOString().slice(0, 10);
  const primerMap = new Map(primers.map((p) => [p.id, p.name]));
  const sampleMap = new Map(samples.map((s) => [s.id, s.name]));

  const assignedCount = ALL_WELL_IDS.filter(
    (id) => wells[id].primerPairId || wells[id].sampleId,
  ).length;

  const usedPrimers = new Set<string>();
  const usedSamples = new Set<string>();
  for (const w of Object.values(wells)) {
    if (w.primerPairId) usedPrimers.add(w.primerPairId);
    if (w.sampleId) usedSamples.add(w.sampleId);
  }

  const rows: string[] = [];
  rows.push(['Date', today].join('\t'));
  rows.push(['Project', meta.projectName || ''].join('\t'));
  rows.push(['Experiment', meta.experimentName || ''].join('\t'));
  rows.push(['Operator', meta.operator || ''].join('\t'));
  rows.push(['Description', meta.description || ''].join('\t'));
  rows.push('');
  rows.push(['Plate Summary'].join('\t'));
  rows.push(['Total assigned wells', `${assignedCount} / 96`].join('\t'));
  rows.push(['Primer pairs', [...usedPrimers].map((id) => primerMap.get(id) ?? id).join(', ')].join('\t'));
  rows.push(['Samples', [...usedSamples].map((id) => sampleMap.get(id) ?? id).join(', ')].join('\t'));

  if (mastermixResults.length > 0) {
    rows.push('');
    for (const r of mastermixResults) {
      rows.push(['Mastermix', r.primerPairName, `${r.wellCount} wells + ${r.extraReactions} extra = ${r.totalReactions} rxns`].join('\t'));
      rows.push(['Component', 'Per rxn (µL)', 'Total (µL)'].join('\t'));
      for (const c of r.components) {
        const name = c.isWaterToVolume ? `${c.componentName} (to vol)` : c.componentName;
        rows.push([name, c.perReactionUL.toFixed(2), c.totalUL.toFixed(2)].join('\t'));
      }
      const totalPerRxn = r.components.reduce((s, c) => s + c.perReactionUL, 0);
      const totalTotal = r.components.reduce((s, c) => s + c.totalUL, 0);
      rows.push(['Total', totalPerRxn.toFixed(2), totalTotal.toFixed(2)].join('\t'));
      rows.push('');
    }
  }

  return rows.join('\n');
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
