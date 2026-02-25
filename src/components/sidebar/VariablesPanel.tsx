import { useState } from 'react';
import { useStore } from '../../store';
import {
  PALETTE_COUNT,
  getVariableColor,
  getVariableBgColor,
  getVariableTextColor,
  getValueColor,
} from '../../utils/colors';

const PALETTE_INDICES = Array.from({ length: PALETTE_COUNT }, (_, i) => i);

export function VariablesPanel() {
  const variables = useStore((s) => s.variables);
  const selectedWells = useStore((s) => s.selectedWells);
  const paintMode = useStore((s) => s.paintMode);
  const setPaintMode = useStore((s) => s.setPaintMode);
  const assignWells = useStore((s) => s.assignWells);
  const addVariable = useStore((s) => s.addVariable);
  const updateVariable = useStore((s) => s.updateVariable);
  const deleteVariable = useStore((s) => s.deleteVariable);
  const setVariableColor = useStore((s) => s.setVariableColor);
  const addValue = useStore((s) => s.addValue);
  const updateValue = useStore((s) => s.updateValue);
  const deleteValue = useStore((s) => s.deleteValue);
  const clearAllWells = useStore((s) => s.clearAllWells);

  const [editingVarId, setEditingVarId] = useState<string | null>(null);
  const [editingValId, setEditingValId] = useState<string | null>(null);
  const [pickingColorForId, setPickingColorForId] = useState<string | null>(null);
  const [newVarName, setNewVarName] = useState('');
  const [newValueLabels, setNewValueLabels] = useState<Record<string, string>>({});

  function handleAssign(variableId: string, valueId: string) {
    if (selectedWells.length > 0) {
      assignWells(selectedWells, variableId, valueId);
    } else {
      if (paintMode?.variableId === variableId && paintMode?.valueId === valueId) {
        setPaintMode(null);
      } else {
        setPaintMode({ variableId, valueId });
      }
    }
  }

  function handleAddVariable() {
    if (!newVarName.trim()) return;
    addVariable(newVarName.trim());
    setNewVarName('');
  }

  return (
    <div className="space-y-3">
      {/* Add variable */}
      <div className="flex gap-1">
        <input
          type="text"
          value={newVarName}
          onChange={(e) => setNewVarName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddVariable()}
          placeholder="New variable name"
          className="flex-1 text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-blue-400"
        />
        <button
          onClick={handleAddVariable}
          className="px-2 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          +
        </button>
      </div>

      {variables.length === 0 && (
        <p className="text-xs text-gray-400 text-center py-4">
          Add a variable to get started (e.g. "Drug", "Strain")
        </p>
      )}

      {/* Variable list */}
      {variables.map((variable) => {
        const ci = variable.colorIndex;
        const swatchColor = getVariableColor(ci);
        const headerBg = getVariableBgColor(ci);
        const textColor = getVariableTextColor(ci);
        const isPickingColor = pickingColorForId === variable.id;

        return (
          <div key={variable.id} className="border rounded-lg overflow-hidden" style={{ borderColor: swatchColor + '80' }}>
            {/* Variable header */}
            <div
              className="flex items-center gap-1.5 px-2 py-1.5 border-b"
              style={{ backgroundColor: headerBg, borderColor: swatchColor + '40' }}
            >
              {/* Color swatch — click to open palette */}
              <button
                onClick={() => setPickingColorForId(isPickingColor ? null : variable.id)}
                className="w-4 h-4 rounded-full shrink-0 ring-offset-1 transition-all hover:scale-110"
                style={{
                  backgroundColor: swatchColor,
                  outline: isPickingColor ? `2px solid ${textColor}` : 'none',
                  outlineOffset: '2px',
                }}
                title="Change color"
              />

              {editingVarId === variable.id ? (
                <input
                  autoFocus
                  type="text"
                  defaultValue={variable.name}
                  onBlur={(e) => { updateVariable(variable.id, e.target.value); setEditingVarId(null); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { updateVariable(variable.id, (e.target as HTMLInputElement).value); setEditingVarId(null); }
                    if (e.key === 'Escape') setEditingVarId(null);
                  }}
                  className="flex-1 text-sm font-medium border border-blue-400 rounded px-1 focus:outline-none"
                />
              ) : (
                <span
                  className="flex-1 text-sm font-semibold cursor-pointer"
                  style={{ color: textColor }}
                  onClick={() => setEditingVarId(variable.id)}
                >
                  {variable.name}
                </span>
              )}

              <button
                onClick={() => deleteVariable(variable.id)}
                className="text-gray-400 hover:text-red-500 text-xs px-1"
                title="Delete variable"
              >
                ✕
              </button>
            </div>

            {/* Color palette picker */}
            {isPickingColor && (
              <div
                className="flex flex-wrap gap-1.5 px-2 py-2 border-b"
                style={{ backgroundColor: headerBg, borderColor: swatchColor + '40' }}
              >
                {PALETTE_INDICES.map((idx) => (
                  <button
                    key={idx}
                    onClick={() => { setVariableColor(variable.id, idx); setPickingColorForId(null); }}
                    className="w-5 h-5 rounded-full transition-all hover:scale-110"
                    style={{
                      backgroundColor: getVariableColor(idx),
                      outline: idx === ci ? `2px solid ${getVariableTextColor(idx)}` : 'none',
                      outlineOffset: '2px',
                    }}
                    title={`Color ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            {/* Values */}
            <div className="p-2 space-y-1 bg-white">
              {variable.values.map((val, valIdx) => {
                const isPaintActive = paintMode?.variableId === variable.id && paintMode?.valueId === val.id;
                const btnBg = getValueColor(ci, valIdx, variable.values.length);

                return (
                  <div key={val.id} className="flex items-center gap-1">
                    {editingValId === val.id ? (
                      <input
                        autoFocus
                        type="text"
                        defaultValue={val.label}
                        onBlur={(e) => { updateValue(variable.id, val.id, e.target.value); setEditingValId(null); }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') { updateValue(variable.id, val.id, (e.target as HTMLInputElement).value); setEditingValId(null); }
                          if (e.key === 'Escape') setEditingValId(null);
                        }}
                        className="flex-1 text-sm border border-blue-400 rounded px-1 focus:outline-none"
                      />
                    ) : (
                      <button
                        onClick={() => handleAssign(variable.id, val.id)}
                        className={`flex-1 flex items-center gap-1.5 px-2 py-1 rounded text-sm text-left transition-all
                          ${isPaintActive ? 'ring-2 ring-offset-1 font-semibold' : 'hover:brightness-95'}`}
                        style={{ backgroundColor: btnBg, color: textColor }}
                        title={selectedWells.length > 0
                          ? `Assign to ${selectedWells.length} selected well${selectedWells.length > 1 ? 's' : ''}`
                          : 'Click to enter paint mode'}
                      >
                        <span className="truncate flex-1">{val.label}</span>
                        {isPaintActive && <span className="text-[10px] opacity-70">🖌</span>}
                      </button>
                    )}
                    <button onClick={() => setEditingValId(val.id)} className="text-gray-400 hover:text-gray-600 text-xs px-0.5" title="Edit">✎</button>
                    <button onClick={() => deleteValue(variable.id, val.id)} className="text-gray-400 hover:text-red-500 text-xs px-0.5" title="Delete">✕</button>
                  </div>
                );
              })}

              {/* Add value row */}
              <div className="flex gap-1 mt-1">
                <input
                  type="text"
                  value={newValueLabels[variable.id] ?? ''}
                  onChange={(e) => setNewValueLabels((prev) => ({ ...prev, [variable.id]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const label = (newValueLabels[variable.id] ?? '').trim();
                      if (label) { addValue(variable.id, label); setNewValueLabels((prev) => ({ ...prev, [variable.id]: '' })); }
                    }
                  }}
                  placeholder="Add value…"
                  className="flex-1 text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-blue-400"
                />
                <button
                  onClick={() => {
                    const label = (newValueLabels[variable.id] ?? '').trim();
                    if (label) { addValue(variable.id, label); setNewValueLabels((prev) => ({ ...prev, [variable.id]: '' })); }
                  }}
                  className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {/* Instructions */}
      <div className="text-xs text-gray-400 space-y-1 pt-1">
        {selectedWells.length > 0 ? (
          <p>Click a value to assign it to {selectedWells.length} selected well{selectedWells.length > 1 ? 's' : ''}.</p>
        ) : (
          <p>Select wells on the plate, then click a value — or click a value to enter paint mode.</p>
        )}
        {paintMode && (
          <p className="text-blue-500">Paint mode: click/drag wells to apply. Click value again or Esc to exit.</p>
        )}
      </div>

      <button
        onClick={() => { if (confirm('Clear all well assignments?')) clearAllWells(); }}
        className="w-full text-xs text-gray-400 hover:text-red-500 py-1 border border-gray-200 rounded hover:border-red-300 transition-colors"
      >
        Clear all wells
      </button>
    </div>
  );
}
