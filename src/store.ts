import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { PrimerPair, Sample, ReactionSetup, WellAssignment, Project, ProjectMeta } from './types';
import { ALL_WELL_IDS } from './utils/wells';

export type PaintMode = { type: 'primer' | 'sample'; id: string } | null;
export type SidebarTab = 'primers' | 'samples' | 'setups' | 'calculate' | 'export';

interface WellSnapshot {
  wells: Record<string, WellAssignment>;
}

interface AppState {
  // Data
  primerPairs: PrimerPair[];
  samples: Sample[];
  reactionSetups: ReactionSetup[];
  wells: Record<string, WellAssignment>;
  defaultSetupId: string | null;
  extraReactions: number;
  projectMeta: ProjectMeta;

  // UI
  selectedWells: string[];
  activeTab: SidebarTab;
  paintMode: PaintMode;
  seeded: boolean;

  // History
  history: { past: WellSnapshot[]; future: WellSnapshot[] };

  // Project metadata
  setProjectMeta: (meta: Partial<ProjectMeta>) => void;

  // Primer CRUD
  addPrimerPair: (p: Omit<PrimerPair, 'id'>) => void;
  updatePrimerPair: (id: string, p: Partial<PrimerPair>) => void;
  deletePrimerPair: (id: string) => void;
  clearAllPrimers: () => void;

  // Sample CRUD
  addSample: (s: Omit<Sample, 'id'>) => void;
  updateSample: (id: string, s: Partial<Sample>) => void;
  deleteSample: (id: string) => void;
  clearAllSamples: () => void;

  // Setup CRUD
  addReactionSetup: (s: Omit<ReactionSetup, 'id'>) => void;
  updateReactionSetup: (id: string, s: Partial<ReactionSetup>) => void;
  deleteReactionSetup: (id: string) => void;
  duplicateReactionSetup: (id: string) => void;
  toggleFavoriteSetup: (id: string) => void;

  // Well operations
  assignWell: (wellId: string, assignment: Partial<WellAssignment>) => void;
  assignWells: (wellIds: string[], assignment: Partial<WellAssignment>) => void;
  clearWell: (wellId: string) => void;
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
  setExtraReactions: (n: number) => void;
  setDefaultSetupId: (id: string | null) => void;

  // History
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;

  // Project
  loadProject: (project: Project) => void;
  getProject: () => Project;
  markSeeded: () => void;
}

function emptyWells(): Record<string, WellAssignment> {
  const wells: Record<string, WellAssignment> = {};
  for (const id of ALL_WELL_IDS) {
    wells[id] = { wellId: id, primerPairId: null, sampleId: null, setupId: null };
  }
  return wells;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial data
      primerPairs: [],
      samples: [],
      reactionSetups: [],
      wells: emptyWells(),
      defaultSetupId: null,
      extraReactions: 2,
      projectMeta: { projectName: '', experimentName: '', operator: '', description: '' },
      selectedWells: [],
      activeTab: 'primers',
      paintMode: null,
      seeded: false,
      history: { past: [], future: [] },

      // Project metadata
      setProjectMeta: (meta) =>
        set((s) => ({ projectMeta: { ...s.projectMeta, ...meta } })),

      // Primer CRUD
      addPrimerPair: (p) =>
        set((s) => ({ primerPairs: [...s.primerPairs, { ...p, id: uuidv4() }] })),
      updatePrimerPair: (id, p) =>
        set((s) => ({
          primerPairs: s.primerPairs.map((pp) => (pp.id === id ? { ...pp, ...p } : pp)),
        })),
      deletePrimerPair: (id) =>
        set((s) => {
          const wells = { ...s.wells };
          for (const wellId of ALL_WELL_IDS) {
            if (wells[wellId].primerPairId === id) {
              wells[wellId] = { ...wells[wellId], primerPairId: null };
            }
          }
          return {
            primerPairs: s.primerPairs.filter((pp) => pp.id !== id),
            wells,
          };
        }),
      clearAllPrimers: () =>
        set((s) => {
          const wells = { ...s.wells };
          for (const wellId of ALL_WELL_IDS) {
            if (wells[wellId].primerPairId) {
              wells[wellId] = { ...wells[wellId], primerPairId: null };
            }
          }
          return { primerPairs: [], wells };
        }),

      // Sample CRUD
      addSample: (sample) =>
        set((s) => ({ samples: [...s.samples, { ...sample, id: uuidv4() }] })),
      updateSample: (id, sample) =>
        set((s) => ({
          samples: s.samples.map((sa) => (sa.id === id ? { ...sa, ...sample } : sa)),
        })),
      deleteSample: (id) =>
        set((s) => {
          const wells = { ...s.wells };
          for (const wellId of ALL_WELL_IDS) {
            if (wells[wellId].sampleId === id) {
              wells[wellId] = { ...wells[wellId], sampleId: null };
            }
          }
          return {
            samples: s.samples.filter((sa) => sa.id !== id),
            wells,
          };
        }),
      clearAllSamples: () =>
        set((s) => {
          const wells = { ...s.wells };
          for (const wellId of ALL_WELL_IDS) {
            if (wells[wellId].sampleId) {
              wells[wellId] = { ...wells[wellId], sampleId: null };
            }
          }
          return { samples: [], wells };
        }),

      // Setup CRUD
      addReactionSetup: (setup) =>
        set((s) => {
          const newSetup = { ...setup, id: uuidv4() };
          const setups = [...s.reactionSetups, newSetup];
          return {
            reactionSetups: setups,
            defaultSetupId: s.defaultSetupId ?? newSetup.id,
          };
        }),
      updateReactionSetup: (id, setup) =>
        set((s) => ({
          reactionSetups: s.reactionSetups.map((rs) => (rs.id === id ? { ...rs, ...setup } : rs)),
        })),
      deleteReactionSetup: (id) =>
        set((s) => ({
          reactionSetups: s.reactionSetups.filter((rs) => rs.id !== id),
          defaultSetupId: s.defaultSetupId === id ? null : s.defaultSetupId,
        })),
      duplicateReactionSetup: (id) =>
        set((s) => {
          const original = s.reactionSetups.find((rs) => rs.id === id);
          if (!original) return s;
          const dup: ReactionSetup = {
            ...original,
            id: uuidv4(),
            name: `${original.name} (copy)`,
            components: original.components.map((c) => ({ ...c, id: uuidv4() })),
          };
          return { reactionSetups: [...s.reactionSetups, dup] };
        }),
      toggleFavoriteSetup: (id) =>
        set((s) => ({
          reactionSetups: s.reactionSetups.map((rs) =>
            rs.id === id ? { ...rs, isFavorite: !rs.isFavorite } : rs,
          ),
        })),

      // Well operations
      assignWell: (wellId, assignment) => {
        get().pushHistory();
        set((s) => ({
          wells: {
            ...s.wells,
            [wellId]: { ...s.wells[wellId], ...assignment },
          },
        }));
      },
      assignWells: (wellIds, assignment) => {
        get().pushHistory();
        set((s) => {
          const wells = { ...s.wells };
          for (const wid of wellIds) {
            wells[wid] = { ...wells[wid], ...assignment };
          }
          return { wells };
        });
      },
      clearWell: (wellId) => {
        get().pushHistory();
        set((s) => ({
          wells: {
            ...s.wells,
            [wellId]: { wellId, primerPairId: null, sampleId: null, setupId: null },
          },
        }));
      },
      clearWells: (wellIds) => {
        get().pushHistory();
        set((s) => {
          const wells = { ...s.wells };
          for (const wid of wellIds) {
            wells[wid] = { wellId: wid, primerPairId: null, sampleId: null, setupId: null };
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
            wells[wid] = { ...wells[wid], primerPairId: src.primerPairId, sampleId: src.sampleId, setupId: src.setupId };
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
            wells[wid] = { ...wells[wid], primerPairId: src.primerPairId, sampleId: src.sampleId, setupId: src.setupId };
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
          const lastRow = ALL_WELL_IDS.indexOf(last);
          const curRow = ALL_WELL_IDS.indexOf(wellId);
          const start = Math.min(lastRow, curRow);
          const end = Math.max(lastRow, curRow);
          const range = ALL_WELL_IDS.slice(start, end + 1);
          const combined = new Set([...s.selectedWells, ...range]);
          return { selectedWells: [...combined] };
        }),
      clearSelection: () => set({ selectedWells: [] }),

      // UI
      setActiveTab: (tab) => set({ activeTab: tab }),
      setPaintMode: (mode) => set({ paintMode: mode }),
      setExtraReactions: (n) => set({ extraReactions: n }),
      setDefaultSetupId: (id) => set({ defaultSetupId: id }),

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
          primerPairs: project.primerPairs,
          samples: project.samples,
          reactionSetups: project.reactionSetups,
          wells: project.wells,
          defaultSetupId: project.defaultSetupId,
          extraReactions: project.extraReactions,
          projectMeta: project.meta ?? { projectName: '', experimentName: '', operator: '', description: '' },
        }),
      getProject: (): Project => {
        const s = get();
        return {
          name: 'qPCR Project',
          meta: s.projectMeta,
          primerPairs: s.primerPairs,
          samples: s.samples,
          reactionSetups: s.reactionSetups,
          wells: s.wells,
          defaultSetupId: s.defaultSetupId,
          extraReactions: s.extraReactions,
        };
      },
      markSeeded: () => set({ seeded: true }),
    }),
    {
      name: 'qpcr-planner-storage-v2',
      partialize: (state) => ({
        primerPairs: state.primerPairs,
        samples: state.samples,
        reactionSetups: state.reactionSetups,
        wells: state.wells,
        defaultSetupId: state.defaultSetupId,
        extraReactions: state.extraReactions,
        projectMeta: state.projectMeta,
        seeded: state.seeded,
      }),
    },
  ),
);
