import { v4 as uuidv4 } from 'uuid';
import type { PrimerPair, Sample, ReactionSetup } from './types';

export function createSeedData() {
  const primers: PrimerPair[] = [];

  const samples: Sample[] = [];

  const setup: ReactionSetup = {
    id: uuidv4(),
    name: 'SYBR Green',
    reactionVolume: 20,
    templateAddedSeparately: true,
    isFavorite: true,
    components: [
      {
        id: uuidv4(),
        name: 'SYBR 2X Master Mix',
        kind: 'fixedVolume',
        volume: 10,
        finalConcentration: 0,
        finalConcentrationUnit: 'uM',
        stockConcentration: 0,
        stockConcentrationUnit: 'uM',
        includeInMastermix: true,
      },
      {
        id: uuidv4(),
        name: 'Forward Primer',
        kind: 'concentration',
        volume: 0,
        finalConcentration: 0.5,
        finalConcentrationUnit: 'uM',
        stockConcentration: 10,
        stockConcentrationUnit: 'uM',
        includeInMastermix: true,
      },
      {
        id: uuidv4(),
        name: 'Reverse Primer',
        kind: 'concentration',
        volume: 0,
        finalConcentration: 0.5,
        finalConcentrationUnit: 'uM',
        stockConcentration: 10,
        stockConcentrationUnit: 'uM',
        includeInMastermix: true,
      },
      {
        id: uuidv4(),
        name: 'Nuclease-Free Water',
        kind: 'fixedVolume',
        volume: 0, // will be computed as "to volume"
        finalConcentration: 0,
        finalConcentrationUnit: 'uM',
        stockConcentration: 0,
        stockConcentrationUnit: 'uM',
        includeInMastermix: true,
      },
      {
        id: uuidv4(),
        name: 'Template DNA',
        kind: 'fixedVolume',
        volume: 1,
        finalConcentration: 0,
        finalConcentrationUnit: 'uM',
        stockConcentration: 0,
        stockConcentrationUnit: 'uM',
        includeInMastermix: false,
      },
    ],
  };

  return { primers, samples, setups: [setup] };
}
