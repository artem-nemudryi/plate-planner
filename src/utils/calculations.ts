import type { ReactionSetup, WellAssignment, MastermixResult, MastermixComponentResult } from '../types';
import { computeVolume } from './units';

/** Compute mastermix recipe for a given primer pair's wells */
export function computeMastermix(
  primerPairId: string,
  primerPairName: string,
  wells: Record<string, WellAssignment>,
  setup: ReactionSetup,
  extraReactions: number,
): MastermixResult {
  // Count wells assigned to this primer pair
  const assignedWells = Object.values(wells).filter(
    (w) => w.primerPairId === primerPairId,
  );
  const wellCount = assignedWells.length;
  const totalReactions = wellCount + extraReactions;
  const warnings: string[] = [];

  // Compute per-reaction volumes for each component
  const componentResults: MastermixComponentResult[] = [];
  let usedVolume = 0;
  let waterIndex = -1;

  for (let i = 0; i < setup.components.length; i++) {
    const comp = setup.components[i];
    const isWater = comp.name.toLowerCase().includes('water') ||
                    comp.name.toLowerCase().includes('h2o') ||
                    comp.name.toLowerCase().includes('nuclease');

    let perReactionUL: number;

    if (comp.kind === 'fixedVolume') {
      perReactionUL = comp.volume;
    } else {
      perReactionUL = computeVolume(
        comp.finalConcentration,
        comp.finalConcentrationUnit,
        comp.stockConcentration,
        comp.stockConcentrationUnit,
        setup.reactionVolume,
      );
    }

    if (isWater) {
      waterIndex = componentResults.length;
      // Placeholder — will compute after summing everything else
      componentResults.push({
        componentName: comp.name,
        perReactionUL: 0,
        totalUL: 0,
        isWaterToVolume: true,
      });
    } else {
      if (isNaN(perReactionUL)) {
        warnings.push(`${comp.name}: calculated volume is NaN (check stock concentration)`);
        perReactionUL = 0;
      }
      if (perReactionUL < 0) {
        warnings.push(`${comp.name}: calculated volume is negative (${perReactionUL.toFixed(2)} µL)`);
      }
      usedVolume += perReactionUL;

      componentResults.push({
        componentName: comp.name,
        perReactionUL,
        totalUL: comp.includeInMastermix ? perReactionUL * totalReactions : perReactionUL,
        isWaterToVolume: false,
      });
    }
  }

  // Fill water to volume
  if (waterIndex >= 0) {
    const waterVol = setup.reactionVolume - usedVolume;
    if (waterVol < 0) {
      warnings.push(`Total component volumes (${usedVolume.toFixed(2)} µL) exceed reaction volume (${setup.reactionVolume} µL)`);
    }
    const waterComp = setup.components.find(
      (c) => c.name.toLowerCase().includes('water') ||
             c.name.toLowerCase().includes('h2o') ||
             c.name.toLowerCase().includes('nuclease'),
    );
    const includeInMM = waterComp?.includeInMastermix ?? true;
    componentResults[waterIndex] = {
      componentName: componentResults[waterIndex].componentName,
      perReactionUL: Math.max(0, waterVol),
      totalUL: includeInMM ? Math.max(0, waterVol) * totalReactions : Math.max(0, waterVol),
      isWaterToVolume: true,
    };
  }

  return {
    primerPairId,
    primerPairName,
    setupId: setup.id,
    wellCount,
    extraReactions,
    totalReactions,
    components: componentResults,
    warnings,
  };
}
