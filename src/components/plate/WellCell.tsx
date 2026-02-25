import type { WellAssignment, Variable } from '../../types';
import { getValueColor, getVariableTextColor } from '../../utils/colors';

interface WellCellProps {
  wellId: string;
  assignment: WellAssignment;
  variables: Variable[];
  isSelected: boolean;
  isInDragRect: boolean;
  isCopied: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseEnter: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export function WellCell({
  wellId, assignment, variables, isSelected, isInDragRect, isCopied,
  onMouseDown, onMouseEnter, onContextMenu,
}: WellCellProps) {
  const strips = variables
    .map((v) => {
      const valueId = assignment.values[v.id];
      if (!valueId) return null;
      const valueIdx = v.values.findIndex((val) => val.id === valueId);
      const label = v.values[valueIdx]?.label ?? '';
      return { variableId: v.id, colorIndex: v.colorIndex, valueIdx, totalValues: v.values.length, label };
    })
    .filter(Boolean) as { variableId: string; colorIndex: number; valueIdx: number; totalValues: number; label: string }[];

  const isEmpty = strips.length === 0;

  return (
    <div
      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      onContextMenu={onContextMenu}
      className={`
        relative w-full aspect-square rounded-full text-[9px] leading-tight
        flex flex-col cursor-pointer
        transition-all duration-100 select-none overflow-hidden
        border-2
        ${isInDragRect ? 'ring-2 ring-blue-400' : ''}
        ${isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
        ${isCopied && !isSelected ? 'ring-2 ring-blue-300 ring-offset-1 ring-dashed' : ''}
        ${isEmpty ? 'bg-gray-50 border-gray-200 hover:bg-gray-100 items-center justify-center' : 'border-transparent'}
      `}
    >
      {isEmpty ? (
        <span className="text-gray-300">{wellId}</span>
      ) : (
        strips.map((strip) => (
          <div
            key={strip.variableId}
            className="flex items-center justify-center w-full overflow-hidden px-0.5"
            style={{
              height: `${100 / strips.length}%`,
              backgroundColor: getValueColor(strip.colorIndex, strip.valueIdx, strip.totalValues),
            }}
          >
            <span
              className="font-medium truncate text-[8px] leading-none"
              style={{ color: getVariableTextColor(strip.colorIndex) }}
            >
              {strip.label}
            </span>
          </div>
        ))
      )}
    </div>
  );
}
