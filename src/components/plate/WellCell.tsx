import type { WellAssignment, PrimerPair, Sample } from '../../types';
import { getColor, getBgColor } from '../../utils/colors';

interface WellCellProps {
  wellId: string;
  assignment: WellAssignment;
  primers: PrimerPair[];
  samples: Sample[];
  isSelected: boolean;
  isInDragRect: boolean;
  primerIndex: number;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseEnter: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export function WellCell({
  wellId, assignment, primers, samples, isSelected, isInDragRect, primerIndex,
  onMouseDown, onMouseEnter, onContextMenu,
}: WellCellProps) {
  const primer = assignment.primerPairId
    ? primers.find((p) => p.id === assignment.primerPairId)
    : null;
  const sample = assignment.sampleId
    ? samples.find((s) => s.id === assignment.sampleId)
    : null;

  const hasPrimer = !!primer;
  const hasSample = !!sample;
  const isEmpty = !hasPrimer && !hasSample;

  const primerColor = primer ? getColor(primer.id, primerIndex) : undefined;
  const primerBgColor = primer ? getBgColor(primer.id, primerIndex) : undefined;

  return (
    <div
      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      onContextMenu={onContextMenu}
      className={`
        relative w-full aspect-square rounded-md text-[10px] leading-tight
        flex flex-col items-center justify-center p-0.5 cursor-pointer
        transition-all duration-100 select-none overflow-hidden
        border-2
        ${isInDragRect ? 'ring-2 ring-blue-400 bg-blue-200/50' : ''}
        ${isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
        ${isEmpty ? 'bg-gray-50 border-gray-200 hover:bg-gray-100' : ''}
        ${hasPrimer && !hasSample ? 'border-amber-400' : ''}
        ${hasPrimer && hasSample ? 'border-transparent' : ''}
      `}
      style={hasPrimer ? { backgroundColor: primerBgColor, borderColor: !hasSample ? '#f59e0b' : primerColor } : undefined}
    >
      {primer && (
        <div
          className="font-bold truncate w-full text-center"
          style={{ color: primerColor }}
        >
          {primer.name.length > 6 ? primer.name.slice(0, 6) : primer.name}
        </div>
      )}
      {sample && (
        <div className="text-gray-600 truncate w-full text-center">
          {sample.name.length > 7 ? sample.name.slice(0, 7) : sample.name}
        </div>
      )}
      {isEmpty && (
        <span className="text-gray-300">{wellId}</span>
      )}
    </div>
  );
}
