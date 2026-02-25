import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useStore } from '../../store';
import type { ReactionSetup, Component, ComponentKind, ConcentrationUnit } from '../../types';

function emptyComponent(): Component {
  return {
    id: uuidv4(),
    name: '',
    kind: 'fixedVolume',
    volume: 0,
    finalConcentration: 0,
    finalConcentrationUnit: 'uM',
    stockConcentration: 0,
    stockConcentrationUnit: 'uM',
    includeInMastermix: true,
  };
}

export function SetupsPanel() {
  const setups = useStore((s) => s.reactionSetups);
  const addSetup = useStore((s) => s.addReactionSetup);
  const updateSetup = useStore((s) => s.updateReactionSetup);
  const deleteSetup = useStore((s) => s.deleteReactionSetup);
  const duplicateSetup = useStore((s) => s.duplicateReactionSetup);
  const toggleFav = useStore((s) => s.toggleFavoriteSetup);
  const defaultSetupId = useStore((s) => s.defaultSetupId);
  const setDefaultSetupId = useStore((s) => s.setDefaultSetupId);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formVolume, setFormVolume] = useState('20');
  const [formComponents, setFormComponents] = useState<Component[]>([emptyComponent()]);
  const [formTemplateSep, setFormTemplateSep] = useState(true);

  const startEdit = (setup: ReactionSetup) => {
    setEditingId(setup.id);
    setFormName(setup.name);
    setFormVolume(setup.reactionVolume.toString());
    setFormComponents([...setup.components.map((c) => ({ ...c }))]);
    setFormTemplateSep(setup.templateAddedSeparately);
  };

  const startNew = () => {
    setEditingId('new');
    setFormName('');
    setFormVolume('20');
    setFormComponents([emptyComponent()]);
    setFormTemplateSep(true);
  };

  const handleSave = () => {
    if (!formName.trim()) return;
    const data = {
      name: formName,
      reactionVolume: parseFloat(formVolume) || 20,
      components: formComponents,
      templateAddedSeparately: formTemplateSep,
      isFavorite: false,
    };
    if (editingId === 'new') {
      addSetup(data);
    } else if (editingId) {
      updateSetup(editingId, data);
    }
    setEditingId(null);
  };

  const updateComponent = (idx: number, updates: Partial<Component>) => {
    const newComps = [...formComponents];
    newComps[idx] = { ...newComps[idx], ...updates };
    setFormComponents(newComps);
  };

  const removeComponent = (idx: number) => {
    setFormComponents(formComponents.filter((_, i) => i !== idx));
  };

  const addComponent = () => {
    setFormComponents([...formComponents, emptyComponent()]);
  };

  if (editingId) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm text-gray-700">
            {editingId === 'new' ? 'New Setup' : 'Edit Setup'}
          </h3>
          <button onClick={() => setEditingId(null)} className="text-xs text-gray-500 hover:text-gray-700">
            Cancel
          </button>
        </div>

        <input
          type="text"
          placeholder="Setup name"
          value={formName}
          onChange={(e) => setFormName(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm"
        />

        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500">Reaction volume (µL):</label>
          <input
            type="number"
            step="any"
            value={formVolume}
            onChange={(e) => setFormVolume(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1 text-sm w-20"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-gray-600">
          <input
            type="checkbox"
            checked={formTemplateSep}
            onChange={(e) => setFormTemplateSep(e.target.checked)}
          />
          Template added separately (not in mastermix)
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-gray-500">Components</span>
          {formComponents.map((comp, i) => (
            <div key={comp.id} className="border border-gray-200 rounded p-2 flex flex-col gap-1.5 bg-gray-50">
              <div className="flex gap-1">
                <input
                  type="text"
                  placeholder="Name"
                  value={comp.name}
                  onChange={(e) => updateComponent(i, { name: e.target.value })}
                  className="border border-gray-300 rounded px-2 py-0.5 text-xs flex-1"
                />
                <button
                  onClick={() => removeComponent(i)}
                  className="text-red-400 hover:text-red-600 text-xs px-1"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={comp.kind}
                  onChange={(e) => updateComponent(i, { kind: e.target.value as ComponentKind })}
                  className="border border-gray-300 rounded px-1 py-0.5 text-xs"
                >
                  <option value="fixedVolume">Fixed volume</option>
                  <option value="concentration">Concentration</option>
                </select>

                {comp.kind === 'fixedVolume' ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="any"
                      value={comp.volume || ''}
                      onChange={(e) => updateComponent(i, { volume: parseFloat(e.target.value) || 0 })}
                      className="border border-gray-300 rounded px-1 py-0.5 text-xs w-16"
                    />
                    <span className="text-xs text-gray-500">µL</span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500">Final:</span>
                      <input
                        type="number"
                        step="any"
                        value={comp.finalConcentration || ''}
                        onChange={(e) =>
                          updateComponent(i, { finalConcentration: parseFloat(e.target.value) || 0 })
                        }
                        className="border border-gray-300 rounded px-1 py-0.5 w-16"
                      />
                      <select
                        value={comp.finalConcentrationUnit}
                        onChange={(e) =>
                          updateComponent(i, { finalConcentrationUnit: e.target.value as ConcentrationUnit })
                        }
                        className="border border-gray-300 rounded px-1 py-0.5"
                      >
                        <option value="nM">nM</option>
                        <option value="uM">µM</option>
                        <option value="mM">mM</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500">Stock:</span>
                      <input
                        type="number"
                        step="any"
                        value={comp.stockConcentration || ''}
                        onChange={(e) =>
                          updateComponent(i, { stockConcentration: parseFloat(e.target.value) || 0 })
                        }
                        className="border border-gray-300 rounded px-1 py-0.5 w-16"
                      />
                      <select
                        value={comp.stockConcentrationUnit}
                        onChange={(e) =>
                          updateComponent(i, { stockConcentrationUnit: e.target.value as ConcentrationUnit })
                        }
                        className="border border-gray-300 rounded px-1 py-0.5"
                      >
                        <option value="nM">nM</option>
                        <option value="uM">µM</option>
                        <option value="mM">mM</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-1 text-xs text-gray-500">
                <input
                  type="checkbox"
                  checked={comp.includeInMastermix}
                  onChange={(e) => updateComponent(i, { includeInMastermix: e.target.checked })}
                />
                Include in mastermix
              </label>
            </div>
          ))}

          <button
            onClick={addComponent}
            className="text-xs text-blue-500 hover:text-blue-700"
          >
            + Add component
          </button>
        </div>

        <button
          onClick={handleSave}
          className="bg-blue-500 text-white text-sm px-3 py-1.5 rounded hover:bg-blue-600"
        >
          Save Setup
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm text-gray-700">Reaction Setups</h3>
        <button onClick={startNew} className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded hover:bg-blue-600">
          + New
        </button>
      </div>

      {setups.length === 0 && (
        <p className="text-xs text-gray-400">No setups yet. Create one to get started.</p>
      )}

      {setups.map((setup) => (
        <div
          key={setup.id}
          className={`border rounded-lg p-3 text-sm ${
            setup.id === defaultSetupId ? 'border-blue-400 bg-blue-50' : 'border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-medium">{setup.name}</span>
            <div className="flex gap-1">
              {setup.isFavorite && <span className="text-yellow-500">★</span>}
            </div>
          </div>
          <div className="text-xs text-gray-500 mb-2">
            {setup.reactionVolume} µL | {setup.components.length} components
          </div>
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => setDefaultSetupId(setup.id)}
              className={`text-xs px-2 py-0.5 rounded ${
                setup.id === defaultSetupId
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
            >
              {setup.id === defaultSetupId ? 'Default' : 'Set default'}
            </button>
            <button onClick={() => startEdit(setup)} className="text-xs px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-600">
              Edit
            </button>
            <button onClick={() => duplicateSetup(setup.id)} className="text-xs px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-600">
              Duplicate
            </button>
            <button onClick={() => toggleFav(setup.id)} className="text-xs px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-600">
              {setup.isFavorite ? '★' : '☆'}
            </button>
            <button onClick={() => deleteSetup(setup.id)} className="text-xs px-2 py-0.5 rounded bg-red-50 hover:bg-red-100 text-red-500">
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
