import { useState, useMemo } from 'react';
import { useStore } from '../../store';

export function DilutionPanel() {
  const variables = useStore((s) => s.variables);
  const selectedWells = useStore((s) => s.selectedWells);
  const addValue = useStore((s) => s.addValue);
  const assignWells = useStore((s) => s.assignWells);

  const [startConc, setStartConc] = useState('10');
  const [factor, setFactor] = useState('2');
  const [steps, setSteps] = useState('8');
  const [unit, setUnit] = useState('µg/mL');
  const [targetVariableId, setTargetVariableId] = useState('');
  const [direction, setDirection] = useState<'row' | 'column'>('row');

  const labels = useMemo(() => {
    const start = parseFloat(startConc);
    const f = parseFloat(factor);
    const n = parseInt(steps, 10);
    if (isNaN(start) || isNaN(f) || isNaN(n) || f <= 0 || n <= 0) return [];
    const result: string[] = [];
    let current = start;
    for (let i = 0; i < n; i++) {
      const str = current.toPrecision(current >= 1 ? 3 : 2);
      const formatted = str.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
      result.push(`${formatted} ${unit}`);
      current = current / f;
    }
    return result;
  }, [startConc, factor, steps, unit]);

  function handleApply() {
    if (!targetVariableId) return;
    if (labels.length === 0) return;

    // Add values to the variable (generate new values)
    const store = useStore.getState();
    const variable = store.variables.find((v) => v.id === targetVariableId);
    if (!variable) return;

    // We'll add the generated values and collect their IDs
    // Since addValue doesn't return the ID, we need to snapshot before and after
    const beforeCount = variable.values.length;

    for (const label of labels) {
      addValue(targetVariableId, label);
    }

    // After adding, get the new state
    const after = useStore.getState().variables.find((v) => v.id === targetVariableId);
    if (!after) return;
    const newValues = after.values.slice(beforeCount);

    // Assign to selected wells in order
    const wellsToAssign = selectedWells.length > 0 ? [...selectedWells] : [];
    if (wellsToAssign.length === 0) return;

    for (let i = 0; i < Math.min(newValues.length, wellsToAssign.length); i++) {
      assignWells([wellsToAssign[i]], targetVariableId, newValues[i].id);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-500">
        Generate a serial dilution series and assign values to selected wells in order.
      </p>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-600">Starting concentration</label>
        <div className="flex gap-1">
          <input
            type="number"
            value={startConc}
            onChange={(e) => setStartConc(e.target.value)}
            className="flex-1 text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-blue-400"
          />
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="unit"
            className="w-20 text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-blue-400"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-600">Dilution factor (e.g. 2 for 1:2)</label>
        <input
          type="number"
          value={factor}
          min="1.01"
          step="0.5"
          onChange={(e) => setFactor(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-blue-400"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-600">Number of steps</label>
        <input
          type="number"
          value={steps}
          min="1"
          max="96"
          onChange={(e) => setSteps(e.target.value)}
          className="w-full text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-blue-400"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-600">Target variable</label>
        {variables.length === 0 ? (
          <p className="text-xs text-gray-400">No variables yet — create one in the Variables tab first.</p>
        ) : (
          <select
            value={targetVariableId}
            onChange={(e) => setTargetVariableId(e.target.value)}
            className="w-full text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-blue-400"
          >
            <option value="">Select variable…</option>
            {variables.map((v) => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-600">Direction</label>
        <div className="flex gap-2">
          {(['row', 'column'] as const).map((d) => (
            <button
              key={d}
              onClick={() => setDirection(d)}
              className={`flex-1 text-xs py-1 rounded border transition-colors ${
                direction === d
                  ? 'bg-blue-50 border-blue-400 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {d === 'row' ? 'Row →' : 'Column ↓'}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      {labels.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-gray-600">Preview ({labels.length} values)</p>
          <div className="max-h-28 overflow-y-auto bg-gray-50 rounded p-2 space-y-0.5">
            {labels.map((label, i) => (
              <div key={i} className="text-xs text-gray-700 font-mono">
                {i + 1}. {label}
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={handleApply}
        disabled={!targetVariableId || labels.length === 0 || selectedWells.length === 0}
        className="w-full py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Apply to {selectedWells.length} selected well{selectedWells.length !== 1 ? 's' : ''}
      </button>

      {selectedWells.length === 0 && (
        <p className="text-xs text-gray-400 text-center">Select wells on the plate first.</p>
      )}
    </div>
  );
}
