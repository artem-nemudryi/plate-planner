import { useMemo } from 'react';
import { useStore } from '../../store';
import { computeMastermix } from '../../utils/calculations';
import type { MastermixResult } from '../../types';

export function CalculatePanel() {
  const primers = useStore((s) => s.primerPairs);
  const wells = useStore((s) => s.wells);
  const setups = useStore((s) => s.reactionSetups);
  const defaultSetupId = useStore((s) => s.defaultSetupId);
  const extraReactions = useStore((s) => s.extraReactions);
  const setExtraReactions = useStore((s) => s.setExtraReactions);

  const defaultSetup = setups.find((s) => s.id === defaultSetupId);

  const results: MastermixResult[] = useMemo(() => {
    if (!defaultSetup) return [];

    // Find all primer pairs that are assigned to at least one well
    const usedPrimerIds = new Set<string>();
    for (const w of Object.values(wells)) {
      if (w.primerPairId) usedPrimerIds.add(w.primerPairId);
    }

    return primers
      .filter((p) => usedPrimerIds.has(p.id))
      .map((p) => computeMastermix(p.id, p.name, wells, defaultSetup, extraReactions));
  }, [primers, wells, defaultSetup, extraReactions]);

  if (!defaultSetup) {
    return (
      <div className="flex flex-col gap-3">
        <h3 className="font-semibold text-sm text-gray-700">Mastermix Calculator</h3>
        <p className="text-xs text-gray-400">
          Set a default reaction setup first (Setups tab → "Set default").
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-semibold text-sm text-gray-700">Mastermix Calculator</h3>

      <div className="flex items-center gap-2">
        <label className="text-xs text-gray-500">Extra reactions:</label>
        <input
          type="number"
          min={0}
          value={extraReactions}
          onChange={(e) => setExtraReactions(Math.max(0, parseInt(e.target.value) || 0))}
          className="border border-gray-300 rounded px-2 py-0.5 text-sm w-16"
        />
      </div>

      <div className="text-xs text-gray-500">
        Using setup: <strong>{defaultSetup.name}</strong> ({defaultSetup.reactionVolume} µL)
      </div>

      {results.length === 0 && (
        <p className="text-xs text-gray-400">
          No primer pairs assigned to wells yet.
        </p>
      )}

      {results.map((r) => (
        <div key={r.primerPairId} className="border border-gray-200 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-sm">{r.primerPairName}</span>
            <span className="text-xs text-gray-500">
              {r.wellCount} wells + {r.extraReactions} extra = {r.totalReactions} rxns
            </span>
          </div>

          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="pb-1">Component</th>
                <th className="pb-1 text-right">Per rxn (µL)</th>
                <th className="pb-1 text-right">Total (µL)</th>
              </tr>
            </thead>
            <tbody>
              {r.components.map((c, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td className="py-0.5">
                    {c.componentName}
                    {c.isWaterToVolume && (
                      <span className="text-gray-400 ml-1">(to volume)</span>
                    )}
                  </td>
                  <td className="py-0.5 text-right font-mono">{c.perReactionUL.toFixed(2)}</td>
                  <td className="py-0.5 text-right font-mono">{c.totalUL.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-medium border-t border-gray-200">
                <td className="pt-1">Total</td>
                <td className="pt-1 text-right font-mono">
                  {r.components.reduce((sum, c) => sum + c.perReactionUL, 0).toFixed(2)}
                </td>
                <td className="pt-1 text-right font-mono">
                  {r.components.reduce((sum, c) => sum + c.totalUL, 0).toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>

          {r.warnings.length > 0 && (
            <div className="mt-2 flex flex-col gap-0.5">
              {r.warnings.map((w, i) => (
                <div key={i} className="text-xs text-red-500 bg-red-50 rounded px-2 py-0.5">
                  ⚠ {w}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
