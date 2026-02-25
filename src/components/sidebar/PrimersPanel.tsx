import { useState } from 'react';
import { useStore } from '../../store';
import { SelectableTile } from '../shared/DraggableTile';
import { getColor, getBgColor } from '../../utils/colors';

export function PrimersPanel() {
  const primers = useStore((s) => s.primerPairs);
  const addPrimerPair = useStore((s) => s.addPrimerPair);
  const updatePrimerPair = useStore((s) => s.updatePrimerPair);
  const deletePrimerPair = useStore((s) => s.deletePrimerPair);
  const clearAllPrimers = useStore((s) => s.clearAllPrimers);
  const selectedWells = useStore((s) => s.selectedWells);
  const assignWells = useStore((s) => s.assignWells);

  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [fwd, setFwd] = useState('');
  const [rev, setRev] = useState('');
  const [notes, setNotes] = useState('');

  const resetForm = () => {
    setName('');
    setFwd('');
    setRev('');
    setNotes('');
    setEditing(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updatePrimerPair(editing, { name, fwdPrimerId: fwd, revPrimerId: rev, notes });
      resetForm();
    } else {
      addPrimerPair({ name, fwdPrimerId: fwd, revPrimerId: rev, notes });
      resetForm();
    }
  };

  const startEdit = (id: string) => {
    const p = primers.find((pp) => pp.id === id);
    if (!p) return;
    setEditing(id);
    setName(p.name);
    setFwd(p.fwdPrimerId);
    setRev(p.revPrimerId);
    setNotes(p.notes);
  };

  const hasSelection = selectedWells.length > 0;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-semibold text-sm text-gray-700">Primer Pairs</h3>

      {primers.length > 0 && !hasSelection && (
        <p className="text-xs text-gray-400 italic">Select wells on the plate first</p>
      )}

      {/* Tiles */}
      <div className="flex flex-col gap-1.5">
        {primers.map((p, i) => (
          <div key={p.id} className="flex items-center gap-1">
            <div className="flex-1">
              <SelectableTile
                id={p.id}
                label={p.name}
                color={getColor(p.id, i)}
                bgColor={getBgColor(p.id, i)}
                disabled={!hasSelection}
                onClick={() => {
                  if (hasSelection) {
                    assignWells(selectedWells, { primerPairId: p.id });
                  }
                }}
              />
            </div>
            <button
              onClick={() => startEdit(p.id)}
              className="text-gray-400 hover:text-blue-500 text-xs px-1"
              title="Edit"
            >
              ✎
            </button>
            <button
              onClick={() => deletePrimerPair(p.id)}
              className="text-gray-400 hover:text-red-500 text-xs px-1"
              title="Delete"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Clear buttons for selected wells */}
      {hasSelection && primers.length > 0 && (
        <div className="flex gap-2">
          <button
            onClick={() => assignWells(selectedWells, { primerPairId: null })}
            className="bg-orange-500 text-white text-xs px-3 py-1 rounded hover:bg-orange-600"
          >
            Clear Primers
          </button>
          <button
            onClick={() => assignWells(selectedWells, { primerPairId: null, sampleId: null })}
            className="bg-red-500 text-white text-xs px-3 py-1 rounded hover:bg-red-600"
          >
            Clear All
          </button>
        </div>
      )}

      {primers.length > 0 && (
        <button
          onClick={clearAllPrimers}
          className="bg-red-500 text-white text-xs px-3 py-1 rounded hover:bg-red-600"
        >
          Clear All Primers
        </button>
      )}

      {/* Add/Edit form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 border-t border-gray-200 pt-3">
        <span className="text-xs font-medium text-gray-500">
          {editing ? 'Edit Primer Pair' : 'Add Primer Pair'}
        </span>
        <input
          type="text"
          placeholder="Name (e.g. GAPDH)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm"
        />
        <input
          type="text"
          placeholder="Forward primer ID"
          value={fwd}
          onChange={(e) => setFwd(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm"
        />
        <input
          type="text"
          placeholder="Reverse primer ID"
          value={rev}
          onChange={(e) => setRev(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm"
        />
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
