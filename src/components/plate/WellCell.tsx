import type { WellAssignment, Variable } from '../../types';
import { getColor } from '../../utils/colors';

interface WellCellProps {
  wellId: string;
  assignment: WellAssignment;
  variables: Variable[];
  isSelected: boolean;
  isInDragRect: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseEnter: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export function WellCell({
  wellId, assignment, variables, isSelected, isInDragRect,
  onMouseDown, onMouseEnter, onContextMenu,
}: WellCellProps) {
  // Collect assigned strips: variable + value for each variable that has an assignment
  const strips = variables
    .map((v, idx) => {
      const valueId = assignment.values[v.id];
      if (!valueId) return null;
      const valueLabel = v.values.find((val) => val.id === valueId)?.label ?? '';
      return { variableId: v.id, variableIndex: idx, label: valueLabel };
    })
    .filter(Boolean) as { variableId: string; variableIndex: number; label: string }[];

  const isEmpty = strips.length === 0;

  return (
    <div
      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      onContextMenu={onContextMenu}
      className={`
        relative w-full aspect-square rounded-md text-[9px] leading-tight
        flex flex-col cursor-pointer
        transition-all duration-100 select-none overflow-hidden
        border-2
        ${isInDragRect ? 'ring-2 ring-blue-400' : ''}
        ${isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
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
              backgroundColor: getColor(strip.variableId, strip.variableIndex),
            }}
          >
            <span className="text-white font-medium truncate text-[8px] leading-none">
              {strip.label}
            </span>
          </div>
        ))
      )}
    </div>
  );
}
