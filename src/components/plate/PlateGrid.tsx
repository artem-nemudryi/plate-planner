import { useCallback, useMemo, useState } from 'react';
import { PLATE_FORMATS, getPlateLayout, getWellsInRect } from '../../utils/wells';
import { useStore } from '../../store';
import { WellCell } from './WellCell';
import { ContextMenu } from '../shared/ContextMenu';

export function PlateGrid() {
  const wells = useStore((s) => s.wells);
  const variables = useStore((s) => s.variables);
  const selectedWells = useStore((s) => s.selectedWells);
  const selectWell = useStore((s) => s.selectWell);
  const selectRange = useStore((s) => s.selectRange);
  const clearWells = useStore((s) => s.clearWells);
  const fillRow = useStore((s) => s.fillRow);
  const fillColumn = useStore((s) => s.fillColumn);
  const paintMode = useStore((s) => s.paintMode);
  const assignWells = useStore((s) => s.assignWells);
  const clipboard = useStore((s) => s.clipboard);
  const plateFormat = useStore((s) => s.plateFormat);
  const setPlateFormat = useStore((s) => s.setPlateFormat);

  const { rows, cols, wellIds } = useMemo(() => getPlateLayout(plateFormat), [plateFormat]);

  const copiedWellSet = useMemo(
    () => new Set(clipboard?.sourceWellIds ?? []),
    [clipboard],
  );

  const [dragStart, setDragStart] = useState<string | null>(null);
  const [dragEnd, setDragEnd] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; wellId: string } | null>(null);

  // Compute rectangular drag selection preview
  const dragRectWells = useMemo(() => {
    if (!dragStart || !dragEnd) return new Set<string>();
    return new Set(getWellsInRect(dragStart, dragEnd));
  }, [dragStart, dragEnd]);

  const handleMouseDown = useCallback(
    (wellId: string, e: React.MouseEvent) => {
      if (e.button === 2) return;

      if (paintMode) {
        assignWells([wellId], paintMode.variableId, paintMode.valueId);
        return;
      }

      if (e.shiftKey) {
        selectRange(wellId);
      } else if (e.ctrlKey || e.metaKey) {
        selectWell(wellId, true);
      } else {
        setDragStart(wellId);
        setDragEnd(wellId);
      }
    },
    [selectWell, selectRange, paintMode, assignWells],
  );

  const handleMouseEnter = useCallback(
    (wellId: string, e: React.MouseEvent) => {
      if (paintMode && e.buttons === 1) {
        assignWells([wellId], paintMode.variableId, paintMode.valueId);
        return;
      }
      if (dragStart && e.buttons === 1) {
        setDragEnd(wellId);
      }
    },
    [dragStart, paintMode, assignWells],
  );

  const handleMouseUp = useCallback(() => {
    if (!paintMode && dragStart && dragEnd) {
      const rectWells = getWellsInRect(dragStart, dragEnd);
      useStore.setState({ selectedWells: rectWells });
    }
    setDragStart(null);
    setDragEnd(null);
  }, [dragStart, dragEnd, paintMode]);

  const handleContextMenu = useCallback(
    (wellId: string, e: React.MouseEvent) => {
      e.preventDefault();
      setContextMenu({ x: e.clientX, y: e.clientY, wellId });
    },
    [],
  );

  const assignedCount = wellIds.filter(
    (id) => Object.keys(wells[id]?.values ?? {}).length > 0,
  ).length;

  return (
    <div className="flex flex-col gap-1" onMouseUp={handleMouseUp} onClick={(e) => e.stopPropagation()}>
      {/* Format selector */}
      <div className="flex items-center gap-1 mb-1">
        <span className="text-xs text-gray-500 mr-1">Format:</span>
        {PLATE_FORMATS.map((fmt) => (
          <button
            key={fmt}
            onClick={() => {
              if (fmt !== plateFormat && !confirm(`Switch to ${fmt}-well plate? This will clear all well assignments.`)) return;
              setPlateFormat(fmt);
            }}
            className={`text-xs px-2 py-0.5 rounded border transition-colors ${
              plateFormat === fmt
                ? 'bg-blue-50 border-blue-400 text-blue-700 font-medium'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {fmt}-well
          </button>
        ))}
      </div>

      {/* Plate border */}
      <div className="border-2 border-gray-300 rounded-lg p-3 bg-white inline-block">
      {/* Column headers */}
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `2rem repeat(${cols.length}, 1fr)` }}>
        <div />
        {cols.map((col) => (
          <div key={col} className="text-center text-xs font-bold text-gray-500">
            {col}
          </div>
        ))}
      </div>

      {/* Grid rows */}
      {rows.map((row) => (
        <div
          key={row}
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `2rem repeat(${cols.length}, 1fr)` }}
        >
          <div className="flex items-center justify-center text-xs font-bold text-gray-500">
            {row}
          </div>
          {cols.map((col) => {
            const wellId = `${row}${col}`;
            return (
              <WellCell
                key={wellId}
                wellId={wellId}
                assignment={wells[wellId]}
                variables={variables}
                isSelected={selectedWells.includes(wellId)}
                isInDragRect={dragRectWells.has(wellId)}
                isCopied={copiedWellSet.has(wellId)}
                onMouseDown={(e) => handleMouseDown(wellId, e)}
                onMouseEnter={(e) => handleMouseEnter(wellId, e)}
                onContextMenu={(e) => handleContextMenu(wellId, e)}
              />
            );
          })}
        </div>
      ))}
      </div>{/* /plate border */}

      {/* Stats */}
      <div className="flex gap-4 mt-2 text-xs text-gray-500">
        <span>Assigned: {assignedCount} / {wellIds.length}</span>
        {selectedWells.length > 0 && <span>Selected: {selectedWells.length}</span>}
        {paintMode && <span className="text-blue-600 font-medium">Paint mode active — click or drag wells</span>}
        {clipboard && !paintMode && (
          <span className="text-blue-500">
            {clipboard.sourceWellIds.length} well{clipboard.sourceWellIds.length > 1 ? 's' : ''} in clipboard — select target &amp; Ctrl+V to paste
          </span>
        )}
      </div>

      {/* Context menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          wellId={contextMenu.wellId}
          hasSelection={selectedWells.length > 1}
          onClose={() => setContextMenu(null)}
          onClear={() => {
            clearWells([contextMenu.wellId]);
            setContextMenu(null);
          }}
          onClearSelected={() => {
            clearWells(selectedWells);
            setContextMenu(null);
          }}
          onFillRow={() => {
            fillRow(contextMenu.wellId);
            setContextMenu(null);
          }}
          onFillColumn={() => {
            fillColumn(contextMenu.wellId);
            setContextMenu(null);
          }}
        />
      )}
    </div>
  );
}
