import type { ConcentrationUnit } from '../types';

/** Convert concentration to nanomolar */
export function toNanomolar(value: number, unit: ConcentrationUnit): number {
  switch (unit) {
    case 'nM': return value;
    case 'uM': return value * 1000;
    case 'mM': return value * 1_000_000;
  }
}

/** Convert nanomolar to target unit */
export function fromNanomolar(nM: number, unit: ConcentrationUnit): number {
  switch (unit) {
    case 'nM': return nM;
    case 'uM': return nM / 1000;
    case 'mM': return nM / 1_000_000;
  }
}

/** C1*V1 = C2*V2 → V1 = (C2*V2) / C1
 *  All concentrations converted to nM internally.
 *  Returns volume in µL. */
export function computeVolume(
  finalConc: number,
  finalConcUnit: ConcentrationUnit,
  stockConc: number,
  stockConcUnit: ConcentrationUnit,
  reactionVolumeUL: number,
): number {
  const c2 = toNanomolar(finalConc, finalConcUnit);
  const c1 = toNanomolar(stockConc, stockConcUnit);
  if (c1 === 0) return NaN;
  return (c2 * reactionVolumeUL) / c1;
}
