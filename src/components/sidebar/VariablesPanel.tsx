import { useState } from 'react';
import { useStore } from '../../store';
import { getColor, getBgColor } from '../../utils/colors';

export function VariablesPanel() {
  const variables = useStore((s) => s.variables);
  const selectedWells = useStore((s) => s.selectedWells);
  const paintMode = useStore((s) => s.paintMode);
  const setPaintMode = useStore((s) => s.setPaintMode);
  const assignWells = useStore((s) => s.assignWells);
  const addVariable = useStore((s) => s.addVariable);
  const updateVariable = useStore((s) => s.updateVariable);
  const deleteVariable = useStore((s) => s.deleteVariable);
  const addValue = useStore((s) => s.addValue);
  const updateValue = useStore((s) => s.updateValue);
  const deleteValue = useStore((s) => s.deleteValue);
  const clearAllWells = useStore((s) => s.clearAllWells);

  const [editingVarId, setEditingVarId] = useState<string | null>(null);
  const [editingValId, setEditingValId] = useState<string | null>(null);
  const [newVarName, setNewVarName] = useState('');
  const [newValueLabels, setNewValueLabels] = useState<Record<string, string>>({});

  function handleAssign(variableId: string, valueId: string) {
    if (selectedWells.length > 0) {
      assignWells(selectedWells, variableId, valueId);
    } else {
      // Enter paint mode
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
      {variables.map((variable, varIdx) => {
        const varColor = getColor(variable.id, varIdx);
        const varBgColor = getBgColor(variable.id, varIdx);
        return (
          <div key={variable.id} className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Variable header */}
            <div className="flex items-center gap-1 px-2 py-1.5 bg-gray-50 border-b border-gray-200">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: varColor }}
              />
              {editingVarId === variable.id ? (
                <input
                  autoFocus
                  type="text"
                  defaultValue={variable.name}
                  onBlur={(e) => {
                    updateVariable(variable.id, e.target.value);
                    setEditingVarId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      updateVariable(variable.id, (e.target as HTMLInputElement).value);
                      setEditingVarId(null);
                    }
                    if (e.key === 'Escape') setEditingVarId(null);
                  }}
                  className="flex-1 text-sm font-medium border border-blue-400 rounded px-1 focus:outline-none"
                />
              ) : (
                <span
                  className="flex-1 text-sm font-medium text-gray-700 cursor-pointer hover:text-blue-600"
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

            {/* Values */}
            <div className="p-2 space-y-1">
              {variable.values.map((val) => {
                const isPaintActive = paintMode?.variableId === variable.id && paintMode?.valueId === val.id;
                return (
                  <div key={val.id} className="flex items-center gap-1">
                    {editingValId === val.id ? (
                      <input
                        autoFocus
                        type="text"
                        defaultValue={val.label}
                        onBlur={(e) => {
                          updateValue(variable.id, val.id, e.target.value);
                          setEditingValId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            updateValue(variable.id, val.id, (e.target as HTMLInputElement).value);
                            setEditingValId(null);
                          }
                          if (e.key === 'Escape') setEditingValId(null);
                        }}
                        className="flex-1 text-sm border border-blue-400 rounded px-1 focus:outline-none"
                      />
                    ) : (
                      <button
                        onClick={() => handleAssign(variable.id, val.id)}
                        className={`flex-1 flex items-center gap-1.5 px-2 py-1 rounded text-sm text-left transition-all
                          ${isPaintActive
                            ? 'ring-2 ring-blue-500 font-medium'
                            : 'hover:opacity-90'
                          }`}
                        style={{
                          backgroundColor: varBgColor,
                          color: varColor,
                          borderColor: varColor,
                          border: '1.5px solid',
                        }}
                        title={selectedWells.length > 0 ? `Assign to ${selectedWells.length} selected wells` : 'Click to enter paint mode'}
                      >
                        <span className="truncate flex-1">{val.label}</span>
                        {isPaintActive && <span className="text-[10px]">🖌</span>}
                      </button>
                    )}
                    <button
                      onClick={() => setEditingValId(val.id)}
                      className="text-gray-400 hover:text-gray-600 text-xs px-0.5"
                      title="Edit"
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => deleteValue(variable.id, val.id)}
                      className="text-gray-400 hover:text-red-500 text-xs px-0.5"
                      title="Delete value"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}

              {/* Add value row */}
              <div className="flex gap-1 mt-1">
                <input
                  type="text"
                  value={newValueLabels[variable.id] ?? ''}
                  onChange={(e) =>
                    setNewValueLabels((prev) => ({ ...prev, [variable.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const label = (newValueLabels[variable.id] ?? '').trim();
                      if (label) {
                        addValue(variable.id, label);
                        setNewValueLabels((prev) => ({ ...prev, [variable.id]: '' }));
                      }
                    }
                  }}
                  placeholder="Add value…"
                  className="flex-1 text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:border-blue-400"
                />
                <button
                  onClick={() => {
                    const label = (newValueLabels[variable.id] ?? '').trim();
                    if (label) {
                      addValue(variable.id, label);
                      setNewValueLabels((prev) => ({ ...prev, [variable.id]: '' }));
                    }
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
          <p>Select wells on the plate first, then click a value — or click a value to enter paint mode.</p>
        )}
        {paintMode && (
          <p className="text-blue-500">Paint mode: click/drag wells to apply. Click value again to exit.</p>
        )}
      </div>

      {/* Clear all wells button */}
      <button
        onClick={() => {
          if (confirm('Clear all well assignments?')) clearAllWells();
        }}
        className="w-full text-xs text-gray-400 hover:text-red-500 py-1 border border-gray-200 rounded hover:border-red-300 transition-colors"
      >
        Clear all wells
      </button>
    </div>
  );
}
