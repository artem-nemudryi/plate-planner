export type ConcentrationUnit = 'nM' | 'uM' | 'mM';

export type ComponentKind = 'fixedVolume' | 'concentration';

export interface PrimerPair {
  id: string;
  name: string;
  fwdPrimerId: string;
  revPrimerId: string;
  notes: string;
}

export interface ProjectMeta {
  projectName: string;
  experimentName: string;
  operator: string;
  description: string;
}

export interface Sample {
  id: string;
  name: string;
  concentration: number;
  concentrationUnit: ConcentrationUnit;
  notes: string;
}

export interface Component {
  id: string;
  name: string;
  kind: ComponentKind;
  /** For fixedVolume: volume in µL per reaction */
  volume: number;
  /** For concentration: desired final concentration */
  finalConcentration: number;
  finalConcentrationUnit: ConcentrationUnit;
  /** For concentration: stock concentration */
  stockConcentration: number;
  stockConcentrationUnit: ConcentrationUnit;
  /** Whether to include this component in mastermix (vs. added per-well) */
  includeInMastermix: boolean;
}

export interface ReactionSetup {
  id: string;
  name: string;
  /** Total reaction volume in µL */
  reactionVolume: number;
  components: Component[];
  /** If true, template is added separately (not in mastermix) */
  templateAddedSeparately: boolean;
  /** Favorite / default setup */
  isFavorite: boolean;
}

export interface WellAssignment {
  wellId: string;
  primerPairId: string | null;
  sampleId: string | null;
  setupId: string | null;
}

export interface MastermixResult {
  primerPairId: string;
  primerPairName: string;
  setupId: string;
  wellCount: number;
  extraReactions: number;
  totalReactions: number;
  components: MastermixComponentResult[];
  warnings: string[];
}

export interface MastermixComponentResult {
  componentName: string;
  perReactionUL: number;
  totalUL: number;
  isWaterToVolume: boolean;
}

export interface Project {
  name: string;
  meta: ProjectMeta;
  primerPairs: PrimerPair[];
  samples: Sample[];
  reactionSetups: ReactionSetup[];
  wells: Record<string, WellAssignment>;
  defaultSetupId: string | null;
  extraReactions: number;
}
