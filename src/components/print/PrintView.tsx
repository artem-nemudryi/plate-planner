import { useMemo } from 'react';
import { useStore } from '../../store';
import { ROWS, COLS, ALL_WELL_IDS } from '../../utils/wells';
import { computeMastermix } from '../../utils/calculations';
import { getColor, getBgColor } from '../../utils/colors';

export function PrintView() {
  const projectMeta = useStore((s) => s.projectMeta);
  const wells = useStore((s) => s.wells);
  const primers = useStore((s) => s.primerPairs);
  const samples = useStore((s) => s.samples);
  const setups = useStore((s) => s.reactionSetups);
  const defaultSetupId = useStore((s) => s.defaultSetupId);
  const extraReactions = useStore((s) => s.extraReactions);

  const defaultSetup = setups.find((s) => s.id === defaultSetupId);

  const primerIndexMap = new Map(primers.map((p, i) => [p.id, i]));
  const primerMap = new Map(primers.map((p) => [p.id, p]));
  const sampleMap = new Map(samples.map((s) => [s.id, s]));

  const mastermixResults = useMemo(() => {
    if (!defaultSetup) return [];
    const usedPrimerIds = new Set<string>();
    for (const w of Object.values(wells)) {
      if (w.primerPairId) usedPrimerIds.add(w.primerPairId);
    }
    return primers
      .filter((p) => usedPrimerIds.has(p.id))
      .map((p) => computeMastermix(p.id, p.name, wells, defaultSetup, extraReactions));
  }, [primers, wells, defaultSetup, extraReactions]);

  const assignedCount = ALL_WELL_IDS.filter((id) => wells[id].primerPairId || wells[id].sampleId).length;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="hidden print:block p-4 text-sm">
      {/* Header */}
      <div className="mb-4 border-b border-gray-300 pb-3">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold">
              {projectMeta.projectName || 'qPCR Experiment'}
            </h1>
            {projectMeta.experimentName && (
              <div className="text-base text-gray-700">{projectMeta.experimentName}</div>
            )}
          </div>
          <div className="text-right text-xs text-gray-500">
            <div>Date: {today}</div>
            {projectMeta.operator && <div>Operator: {projectMeta.operator}</div>}
          </div>
        </div>
        {projectMeta.description && (
          <div className="text-xs text-gray-600 mt-1">{projectMeta.description}</div>
        )}
        <div className="text-xs text-gray-500 mt-1">
          Wells assigned: {assignedCount} / 96
          {defaultSetup && <span className="ml-4">Setup: {defaultSetup.name} ({defaultSetup.reactionVolume} µL)</span>}
        </div>
      </div>

      {/* Plate map */}
      <div className="mb-6" style={{ maxWidth: '6in' }}>
        <h2 className="text-sm font-bold mb-1">Plate Map</h2>
        <table className="w-full border-collapse text-[8px] leading-tight">
          <thead>
            <tr>
              <th className="w-4 p-0.5"></th>
              {COLS.map((col) => (
                <th key={col} className="p-0.5 text-center font-bold text-gray-500 border border-gray-200">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row}>
                <td className="p-0.5 text-center font-bold text-gray-500">{row}</td>
                {COLS.map((col) => {
                  const wellId = `${row}${col}`;
                  const w = wells[wellId];
                  const primer = w.primerPairId ? primerMap.get(w.primerPairId) : null;
                  const sample = w.sampleId ? sampleMap.get(w.sampleId) : null;
                  const idx = primer ? primerIndexMap.get(primer.id) ?? 0 : 0;
                  const bgColor = primer ? getBgColor(primer.id, idx) : undefined;
                  const color = primer ? getColor(primer.id, idx) : undefined;

                  return (
                    <td
                      key={wellId}
                      className="border border-gray-200 p-0.5 text-center align-middle"
                      style={{
                        backgroundColor: bgColor,
                        minWidth: '0.45in',
                        height: '0.4in',
                      }}
                    >
                      {primer && (
                        <div className="font-bold truncate" style={{ color }}>
                          {primer.name.length > 5 ? primer.name.slice(0, 5) : primer.name}
                        </div>
                      )}
                      {sample && (
                        <div className="text-gray-600 truncate">
                          {sample.name.length > 6 ? sample.name.slice(0, 6) : sample.name}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mastermix tables */}
      {mastermixResults.length > 0 && (
        <div>
          <h2 className="text-sm font-bold mb-2">Mastermix Calculations</h2>
          {defaultSetup && (
            <div className="text-xs text-gray-500 mb-2">
              Extra reactions: {extraReactions}
            </div>
          )}
          {mastermixResults.map((r) => (
            <div key={r.primerPairId} className="mb-4 border border-gray-200 rounded p-2">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs">{r.primerPairName}</span>
                <span className="text-[10px] text-gray-500">
                  {r.wellCount} wells + {r.extraReactions} extra = {r.totalReactions} rxns
                </span>
              </div>
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-200">
                    <th className="pb-0.5">Component</th>
                    <th className="pb-0.5 text-right">Per rxn (µL)</th>
                    <th className="pb-0.5 text-right">Total (µL)</th>
                  </tr>
                </thead>
                <tbody>
                  {r.components.map((c, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="py-0.5">
                        {c.componentName}
                        {c.isWaterToVolume && (
                          <span className="text-gray-400 ml-1">(to vol)</span>
                        )}
                      </td>
                      <td className="py-0.5 text-right font-mono">{c.perReactionUL.toFixed(2)}</td>
                      <td className="py-0.5 text-right font-mono">{c.totalUL.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-bold border-t border-gray-300">
                    <td className="pt-0.5">Total</td>
                    <td className="pt-0.5 text-right font-mono">
                      {r.components.reduce((sum, c) => sum + c.perReactionUL, 0).toFixed(2)}
                    </td>
                    <td className="pt-0.5 text-right font-mono">
                      {r.components.reduce((sum, c) => sum + c.totalUL, 0).toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
              {r.warnings.length > 0 && (
                <div className="mt-1">
                  {r.warnings.map((w, i) => (
                    <div key={i} className="text-[10px] text-red-600">! {w}</div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
