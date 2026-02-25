import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Variable, VariableValue, WellAssignment, Project, ProjectMeta } from './types';
import { ALL_WELL_IDS } from './utils/wells';

export type PaintMode = { variableId: string; valueId: string } | null;
export type SidebarTab = 'variables' | 'dilution' | 'export';

interface WellSnapshot {
  wells: Record<string, WellAssignment>;
}

interface AppState {
  // Data
  variables: Variable[];
  wells: Record<string, WellAssignment>;
  projectMeta: ProjectMeta;

  // UI
  selectedWells: string[];
  activeTab: SidebarTab;
  paintMode: PaintMode;

  // History
  history: { past: WellSnapshot[]; future: WellSnapshot[] };

  // Project metadata
  setProjectMeta: (meta: Partial<ProjectMeta>) => void;

  // Variable CRUD
  addVariable: (name: string) => void;
  updateVariable: (id: string, name: string) => void;
  deleteVariable: (id: string) => void;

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

  // History
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;

  // Project
  loadProject: (project: Project) => void;
  getProject: () => Project;
}

function emptyWells(): Record<string, WellAssignment> {
  const wells: Record<string, WellAssignment> = {};
  for (const id of ALL_WELL_IDS) {
    wells[id] = { wellId: id, values: {} };
  }
  return wells;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      variables: [],
      wells: emptyWells(),
      projectMeta: { projectName: '', experimentName: '', operator: '', description: '' },
      selectedWells: [],
      activeTab: 'variables',
      paintMode: null,
      history: { past: [], future: [] },

      // Project metadata
      setProjectMeta: (meta) =>
        set((s) => ({ projectMeta: { ...s.projectMeta, ...meta } })),

      // Variable CRUD
      addVariable: (name) =>
        set((s) => ({ variables: [...s.variables, { id: uuidv4(), name, values: [] }] })),
      updateVariable: (id, name) =>
        set((s) => ({
          variables: s.variables.map((v) => (v.id === id ? { ...v, name } : v)),
        })),
      deleteVariable: (id) =>
        set((s) => {
          // Remove this variable from all well assignments
          const wells = { ...s.wells };
          for (const wellId of ALL_WELL_IDS) {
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
          // Remove this value from all well assignments for this variable
          const wells = { ...s.wells };
          for (const wellId of ALL_WELL_IDS) {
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
        set(() => ({ wells: emptyWells() }));
      },
      fillRow: (wellId) => {
        const s = get();
        const src = s.wells[wellId];
        if (!src) return;
        const row = wellId.charAt(0);
        const wellIds = ALL_WELL_IDS.filter((id) => id.charAt(0) === row);
        s.pushHistory();
        set((state) => {
          const wells = { ...state.wells };
          for (const wid of wellIds) {
            wells[wid] = { ...wells[wid], values: { ...src.values } };
          }
          return { wells };
        });
      },
      fillColumn: (wellId) => {
        const s = get();
        const src = s.wells[wellId];
        if (!src) return;
        const col = wellId.slice(1);
        const wellIds = ALL_WELL_IDS.filter((id) => id.slice(1) === col);
        s.pushHistory();
        set((state) => {
          const wells = { ...state.wells };
          for (const wid of wellIds) {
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
          if (s.selectedWells.length === 0) return { selectedWells: [wellId] };
          const last = s.selectedWells[s.selectedWells.length - 1];
          const lastIdx = ALL_WELL_IDS.indexOf(last);
          const curIdx = ALL_WELL_IDS.indexOf(wellId);
          const start = Math.min(lastIdx, curIdx);
          const end = Math.max(lastIdx, curIdx);
          const range = ALL_WELL_IDS.slice(start, end + 1);
          const combined = new Set([...s.selectedWells, ...range]);
          return { selectedWells: [...combined] };
        }),
      clearSelection: () => set({ selectedWells: [] }),

      // UI
      setActiveTab: (tab) => set({ activeTab: tab }),
      setPaintMode: (mode) => set({ paintMode: mode }),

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
      loadProject: (project) =>
        set({
          variables: project.variables,
          wells: project.wells,
          projectMeta: project.meta ?? { projectName: '', experimentName: '', operator: '', description: '' },
        }),
      getProject: (): Project => {
        const s = get();
        return {
          meta: s.projectMeta,
          variables: s.variables,
          wells: s.wells,
        };
      },
    }),
    {
      name: 'plate-planner-storage-v1',
      partialize: (state) => ({
        variables: state.variables,
        wells: state.wells,
        projectMeta: state.projectMeta,
      }),
    },
  ),
);
