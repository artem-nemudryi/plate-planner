import { useState } from 'react';
import { useStore } from '../../store';
import { SelectableTile } from '../shared/DraggableTile';
import { getColor, getBgColor } from '../../utils/colors';
import type { ConcentrationUnit } from '../../types';

export function SamplesPanel() {
  const samples = useStore((s) => s.samples);
  const addSample = useStore((s) => s.addSample);
  const updateSample = useStore((s) => s.updateSample);
  const deleteSample = useStore((s) => s.deleteSample);
  const clearAllSamples = useStore((s) => s.clearAllSamples);
  const selectedWells = useStore((s) => s.selectedWells);
  const assignWells = useStore((s) => s.assignWells);

  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [conc, setConc] = useState('');
  const [unit, setUnit] = useState<ConcentrationUnit>('nM');
  const [notes, setNotes] = useState('');

  const resetForm = () => {
    setName('');
    setConc('');
    setUnit('nM');
    setNotes('');
    setEditing(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateSample(editing, {
        name,
        concentration: parseFloat(conc) || 0,
        concentrationUnit: unit,
        notes,
      });
      resetForm();
    } else {
      addSample({
        name,
        concentration: parseFloat(conc) || 0,
        concentrationUnit: unit,
        notes,
      });
      resetForm();
    }
  };

  const startEdit = (id: string) => {
    const s = samples.find((sa) => sa.id === id);
    if (!s) return;
    setEditing(id);
    setName(s.name);
    setConc(s.concentration.toString());
    setUnit(s.concentrationUnit);
    setNotes(s.notes);
  };

  const hasSelection = selectedWells.length > 0;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-semibold text-sm text-gray-700">Samples</h3>

      {samples.length > 0 && !hasSelection && (
        <p className="text-xs text-gray-400 italic">Select wells on the plate first</p>
      )}

      <div className="flex flex-col gap-1.5">
        {samples.map((s, i) => (
          <div key={s.id} className="flex items-center gap-1">
            <div className="flex-1">
              <SelectableTile
                id={s.id}
                label={`${s.name}${s.concentration ? ` (${s.concentration} ${s.concentrationUnit})` : ''}`}
                color={getColor(s.id, i + 8)}
                bgColor={getBgColor(s.id, i + 8)}
                disabled={!hasSelection}
                onClick={() => {
                  if (hasSelection) {
                    assignWells(selectedWells, { sampleId: s.id });
                  }
                }}
              />
            </div>
            <button
              onClick={() => startEdit(s.id)}
              className="text-gray-400 hover:text-blue-500 text-xs px-1"
              title="Edit"
            >
              ✎
            </button>
            <button
              onClick={() => deleteSample(s.id)}
              className="text-gray-400 hover:text-red-500 text-xs px-1"
              title="Delete"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Clear buttons for selected wells */}
      {hasSelection && samples.length > 0 && (
        <div className="flex gap-2">
          <button
            onClick={() => assignWells(selectedWells, { sampleId: null })}
            className="bg-orange-500 text-white text-xs px-3 py-1 rounded hover:bg-orange-600"
          >
            Clear Samples
          </button>
          <button
            onClick={() => assignWells(selectedWells, { primerPairId: null, sampleId: null })}
            className="bg-red-500 text-white text-xs px-3 py-1 rounded hover:bg-red-600"
          >
            Clear All
          </button>
        </div>
      )}

      {samples.length > 0 && (
        <button
          onClick={clearAllSamples}
          className="bg-red-500 text-white text-xs px-3 py-1 rounded hover:bg-red-600"
        >
          Clear All Samples
        </button>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 border-t border-gray-200 pt-3">
        <span className="text-xs font-medium text-gray-500">
          {editing ? 'Edit Sample' : 'Add Sample'}
        </span>
        <input
          type="text"
          placeholder="Name (e.g. Control)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="number"
            step="any"
            placeholder="Concentration"
            value={conc}
            onChange={(e) => setConc(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1 text-sm flex-1"
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as ConcentrationUnit)}
            className="border border-gray-300 rounded px-2 py-1 text-sm"
          >
            <option value="nM">nM</option>
            <option value="uM">µM</option>
            <option value="mM">mM</option>
          </select>
        </div>
        <input
          type="text"
          placeholder="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-blue-500 text-white text-sm px-3 py-1 rounded hover:bg-blue-600"
          >
            {editing ? 'Update' : 'Add'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
