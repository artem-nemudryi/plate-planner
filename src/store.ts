import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Variable, VariableValue, WellAssignment, WellValues, Project, ProjectMeta } from './types';
import { type PlateFormat, getPlateLayout, rowIndex, colIndex } from './utils/wells';
import { PALETTE_COUNT } from './utils/colors';

interface ClipboardEntry {
  rowOffset: number;
  colOffset: number;
  values: WellValues;
}

interface Clipboard {
  entries: ClipboardEntry[];
  sourceWellIds: string[];
}

export type PaintMode = { variableId: string; valueId: string } | null;
export type SidebarTab = 'variables' | 'dilution' | 'export';
export type { PlateFormat };

interface WellSnapshot {
  wells: Record<string, WellAssignment>;
}

interface AppState {
  // Data
  variables: Variable[];
  wells: Record<string, WellAssignment>;
  projectMeta: ProjectMeta;
  plateFormat: PlateFormat;

  // UI
  selectedWells: string[];
  activeTab: SidebarTab;
  paintMode: PaintMode;
  clipboard: Clipboard | null;

  // History
  history: { past: WellSnapshot[]; future: WellSnapshot[] };

  // Project metadata
  setProjectMeta: (meta: Partial<ProjectMeta>) => void;

  // Variable CRUD
  addVariable: (name: string) => void;
  updateVariable: (id: string, name: string) => void;
  deleteVariable: (id: string) => void;
  setVariableColor: (id: string, colorIndex: number) => void;

  // Value CRUD
  addValue: (variableId: string, label: string) => void;
  updateValue: (variableId: string, valueId: string, label: string) => void;
  deleteValue: (variableId: string, valueId: string) => void;

  // Well operations
  assignWells: (wellIds: string[], variableId: string, valueId: string) => void;
  clearWellVariable: (wellId: string, variableId: string) => void;
  clearWells: (wellIds: string[]) => void;
  clearAllWells: () => void;
  fillRow: (wellId: string) => void;
  fillColumn: (wellId: string) => void;

  // Selection
  selectWell: (wellId: string, multi: boolean) => void;
  selectRange: (wellId: string) => void;
  clearSelection: () => void;

  // UI actions
  setActiveTab: (tab: SidebarTab) => void;
  setPaintMode: (mode: PaintMode) => void;
  setPlateFormat: (format: PlateFormat) => void;

  // Copy / paste
  copyWells: (wellIds: string[]) => void;
  pasteWells: () => void;

  // History
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;

  // Project
  loadProject: (project: Project) => void;
  getProject: () => Project;
}

function emptyWells(wellIds: string[]): Record<string, WellAssignment> {
  const wells: Record<string, WellAssignment> = {};
  for (const id of wellIds) {
    wells[id] = { wellId: id, values: {} };
  }
  return wells;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      variables: [],
      wells: emptyWells(getPlateLayout(96).wellIds),
      projectMeta: { projectName: '', experimentName: '', operator: '', description: '' },
      plateFormat: 96 as PlateFormat,
      selectedWells: [],
      activeTab: 'variables',
      paintMode: null,
      clipboard: null,
      history: { past: [], future: [] },

      // Project metadata
      setProjectMeta: (meta) =>
        set((s) => ({ projectMeta: { ...s.projectMeta, ...meta } })),

      // Plate format
      setPlateFormat: (format) => {
        const { wellIds } = getPlateLayout(format);
        set({
          plateFormat: format,
          wells: emptyWells(wellIds),
          selectedWells: [],
          clipboard: null,
          history: { past: [], future: [] },
        });
      },

      // Variable CRUD
      addVariable: (name) =>
        set((s) => {
          const usedIndices = new Set(s.variables.map((v) => v.colorIndex));
          let colorIndex = 0;
          while (usedIndices.has(colorIndex) && colorIndex < PALETTE_COUNT) colorIndex++;
          if (colorIndex >= PALETTE_COUNT) colorIndex = s.variables.length % PALETTE_COUNT;
          return { variables: [...s.variables, { id: uuidv4(), name, colorIndex, values: [] }] };
        }),
      updateVariable: (id, name) =>
        set((s) => ({
          variables: s.variables.map((v) => (v.id === id ? { ...v, name } : v)),
        })),
      setVariableColor: (id, colorIndex) =>
        set((s) => ({
          variables: s.variables.map((v) => (v.id === id ? { ...v, colorIndex } : v)),
        })),
      deleteVariable: (id) =>
        set((s) => {
          const { wellIds } = getPlateLayout(s.plateFormat);
          const wells = { ...s.wells };
          for (const wellId of wellIds) {
            if (wellId in wells && id in wells[wellId].values) {
              const values = { ...wells[wellId].values };
              delete values[id];
              wells[wellId] = { ...wells[wellId], values };
            }
          }
          return {
            variables: s.variables.filter((v) => v.id !== id),
            wells,
          };
        }),

      // Value CRUD
      addValue: (variableId, label) =>
        set((s) => ({
          variables: s.variables.map((v) =>
            v.id === variableId
              ? { ...v, values: [...v.values, { id: uuidv4(), label }] }
              : v,
          ),
        })),
      updateValue: (variableId, valueId, label) =>
        set((s) => ({
          variables: s.variables.map((v) =>
            v.id === variableId
              ? {
                  ...v,
                  values: v.values.map((val: VariableValue) =>
                    val.id === valueId ? { ...val, label } : val,
                  ),
                }
              : v,
          ),
        })),
      deleteValue: (variableId, valueId) =>
        set((s) => {
          const { wellIds } = getPlateLayout(s.plateFormat);
          const wells = { ...s.wells };
          for (const wellId of wellIds) {
            if (wells[wellId].values[variableId] === valueId) {
              const values = { ...wells[wellId].values };
              delete values[variableId];
              wells[wellId] = { ...wells[wellId], values };
            }
          }
          return {
            variables: s.variables.map((v) =>
              v.id === variableId
                ? { ...v, values: v.values.filter((val: VariableValue) => val.id !== valueId) }
                : v,
            ),
            wells,
          };
        }),

      // Well operations
      assignWells: (wellIds, variableId, valueId) => {
        get().pushHistory();
        set((s) => {
          const wells = { ...s.wells };
          for (const wid of wellIds) {
            wells[wid] = {
              ...wells[wid],
              values: { ...wells[wid].values, [variableId]: valueId },
            };
          }
          return { wells };
        });
      },
      clearWellVariable: (wellId, variableId) => {
        get().pushHistory();
        set((s) => {
          const values = { ...s.wells[wellId].values };
          delete values[variableId];
          return {
            wells: {
              ...s.wells,
              [wellId]: { ...s.wells[wellId], values },
            },
          };
        });
      },
      clearWells: (wellIds) => {
        get().pushHistory();
        set((s) => {
          const wells = { ...s.wells };
          for (const wid of wellIds) {
            wells[wid] = { wellId: wid, values: {} };
          }
          return { wells };
        });
      },
      clearAllWells: () => {
        get().pushHistory();
        set((s) => ({ wells: emptyWells(getPlateLayout(s.plateFormat).wellIds) }));
      },
      fillRow: (wellId) => {
        const s = get();
        const src = s.wells[wellId];
        if (!src) return;
        const { wellIds } = getPlateLayout(s.plateFormat);
        const row = wellId.charAt(0);
        const rowWellIds = wellIds.filter((id) => id.charAt(0) === row);
        s.pushHistory();
        set((state) => {
          const wells = { ...state.wells };
          for (const wid of rowWellIds) {
            wells[wid] = { ...wells[wid], values: { ...src.values } };
          }
          return { wells };
        });
      },
      fillColumn: (wellId) => {
        const s = get();
        const src = s.wells[wellId];
        if (!src) return;
        const { wellIds } = getPlateLayout(s.plateFormat);
        const col = wellId.slice(1);
        const colWellIds = wellIds.filter((id) => id.slice(1) === col);
        s.pushHistory();
        set((state) => {
          const wells = { ...state.wells };
          for (const wid of colWellIds) {
            wells[wid] = { ...wells[wid], values: { ...src.values } };
          }
          return { wells };
        });
      },

      // Selection
      selectWell: (wellId, multi) =>
        set((s) => {
          if (multi) {
            const idx = s.selectedWells.indexOf(wellId);
            if (idx >= 0) {
              return { selectedWells: s.selectedWells.filter((w) => w !== wellId) };
            }
            return { selectedWells: [...s.selectedWells, wellId] };
          }
          return { selectedWells: [wellId] };
        }),
      selectRange: (wellId) =>
        set((s) => {
          const { wellIds } = getPlateLayout(s.plateFormat);
          if (s.selectedWells.length === 0) return { selectedWells: [wellId] };
          const last = s.selectedWells[s.selectedWells.length - 1];
          const lastIdx = wellIds.indexOf(last);
          const curIdx = wellIds.indexOf(wellId);
          const start = Math.min(lastIdx, curIdx);
          const end = Math.max(lastIdx, curIdx);
          const range = wellIds.slice(start, end + 1);
          const combined = new Set([...s.selectedWells, ...range]);
          return { selectedWells: [...combined] };
        }),
      clearSelection: () => set({ selectedWells: [] }),

      // UI
      setActiveTab: (tab) => set({ activeTab: tab }),
      setPaintMode: (mode) => set({ paintMode: mode }),

      // Copy / paste
      copyWells: (wellIds) =>
        set((s) => {
          if (wellIds.length === 0) return s;
          const minRow = Math.min(...wellIds.map(rowIndex));
          const minCol = Math.min(...wellIds.map(colIndex));
          const entries: ClipboardEntry[] = wellIds.map((id) => ({
            rowOffset: rowIndex(id) - minRow,
            colOffset: colIndex(id) - minCol,
            values: { ...s.wells[id].values },
          }));
          return { clipboard: { entries, sourceWellIds: [...wellIds] } };
        }),
      pasteWells: () => {
        const s = get();
        if (!s.clipboard || s.selectedWells.length === 0) return;
        const anchorRow = Math.min(...s.selectedWells.map(rowIndex));
        const anchorCol = Math.min(...s.selectedWells.map(colIndex));
        s.pushHistory();
        set((state) => {
          const { rows, cols } = getPlateLayout(state.plateFormat);
          const wells = { ...state.wells };
          for (const entry of state.clipboard!.entries) {
            const r = anchorRow + entry.rowOffset;
            const c = anchorCol + entry.colOffset;
            if (r < 0 || r >= rows.length || c < 0 || c >= cols.length) continue;
            const targetId = `${rows[r]}${cols[c]}`;
            wells[targetId] = {
              ...wells[targetId],
              values: { ...wells[targetId].values, ...entry.values },
            };
          }
          return { wells };
        });
      },

      // History
      pushHistory: () =>
        set((s) => ({
          history: {
            past: [...s.history.past.slice(-49), { wells: { ...s.wells } }],
            future: [],
          },
        })),
      undo: () =>
        set((s) => {
          if (s.history.past.length === 0) return s;
          const prev = s.history.past[s.history.past.length - 1];
          return {
            wells: prev.wells,
            history: {
              past: s.history.past.slice(0, -1),
              future: [{ wells: { ...s.wells } }, ...s.history.future],
            },
          };
        }),
      redo: () =>
        set((s) => {
          if (s.history.future.length === 0) return s;
          const next = s.history.future[0];
          return {
            wells: next.wells,
            history: {
              past: [...s.history.past, { wells: { ...s.wells } }],
              future: s.history.future.slice(1),
            },
          };
        }),

      // Project
      loadProject: (project) => {
        const format = (project.plateFormat ?? 96) as PlateFormat;
        const { wellIds } = getPlateLayout(format);
        const wells = emptyWells(wellIds);
        for (const id of wellIds) {
          if (project.wells[id]) wells[id] = project.wells[id];
        }
        set({
          variables: project.variables,
          wells,
          projectMeta: project.meta ?? { projectName: '', experimentName: '', operator: '', description: '' },
          plateFormat: format,
          selectedWells: [],
          clipboard: null,
          history: { past: [], future: [] },
        });
      },
      getProject: (): Project => {
        const s = get();
        return {
          meta: s.projectMeta,
          variables: s.variables,
          wells: s.wells,
          plateFormat: s.plateFormat,
        };
      },
    }),
    {
      name: 'plate-planner-storage-v2',
      partialize: (state) => ({
        variables: state.variables,
        wells: state.wells,
        projectMeta: state.projectMeta,
        plateFormat: state.plateFormat,
      }),
    },
  ),
);
