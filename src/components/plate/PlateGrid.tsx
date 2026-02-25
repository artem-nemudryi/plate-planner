import { useCallback, useMemo, useState } from 'react';
import { ROWS, COLS, ALL_WELL_IDS, getWellsInRect } from '../../utils/wells';
import { useStore } from '../../store';
import { WellCell } from './WellCell';
import { ContextMenu } from '../shared/ContextMenu';

export function PlateGrid() {
  const wells = useStore((s) => s.wells);
  const primers = useStore((s) => s.primerPairs);
  const samples = useStore((s) => s.samples);
  const selectedWells = useStore((s) => s.selectedWells);
  const selectWell = useStore((s) => s.selectWell);
  const selectRange = useStore((s) => s.selectRange);
  const clearWell = useStore((s) => s.clearWell);
  const clearWells = useStore((s) => s.clearWells);
  const fillRow = useStore((s) => s.fillRow);
  const fillColumn = useStore((s) => s.fillColumn);

  const [dragStart, setDragStart] = useState<string | null>(null);
  const [dragEnd, setDragEnd] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; wellId: string } | null>(null);

  // Build a primer index map for color assignment
  const primerIndexMap = new Map(primers.map((p, i) => [p.id, i]));

  // Compute rectangular drag selection preview
  const dragRectWells = useMemo(() => {
    if (!dragStart || !dragEnd) return new Set<string>();
    return new Set(getWellsInRect(dragStart, dragEnd));
  }, [dragStart, dragEnd]);

  const handleMouseDown = useCallback(
    (wellId: string, e: React.MouseEvent) => {
      if (e.button === 2) return; // right click handled by context menu

      if (e.shiftKey) {
        selectRange(wellId);
      } else if (e.ctrlKey || e.metaKey) {
        selectWell(wellId, true);
      } else {
        // Start drag selection
        setDragStart(wellId);
        setDragEnd(wellId);
      }
    },
    [selectWell, selectRange],
  );

  const handleMouseEnter = useCallback(
    (wellId: string, e: React.MouseEvent) => {
      if (dragStart && e.buttons === 1) {
        setDragEnd(wellId);
      }
    },
    [dragStart],
  );

  const handleMouseUp = useCallback(() => {
    if (dragStart && dragEnd) {
      const rectWells = getWellsInRect(dragStart, dragEnd);
      useStore.setState({ selectedWells: rectWells });
    }
    setDragStart(null);
    setDragEnd(null);
  }, [dragStart, dragEnd]);

  const handleContextMenu = useCallback(
    (wellId: string, e: React.MouseEvent) => {
      e.preventDefault();
      setContextMenu({ x: e.clientX, y: e.clientY, wellId });
    },
    [],
  );


  return (
    <div className="flex flex-col gap-1" onMouseUp={handleMouseUp}>
      {/* Column headers */}
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `2rem repeat(${COLS.length}, 1fr)` }}>
        <div /> {/* empty corner */}
        {COLS.map((col) => (
          <div key={col} className="text-center text-xs font-bold text-gray-500">
            {col}
          </div>
        ))}
      </div>

      {/* Grid rows */}
      {ROWS.map((row) => (
        <div
          key={row}
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `2rem repeat(${COLS.length}, 1fr)` }}
        >
          {/* Row header */}
          <div className="flex items-center justify-center text-xs font-bold text-gray-500">
            {row}
          </div>
          {COLS.map((col) => {
            const wellId = `${row}${col}`;
            return (
              <WellCell
                key={wellId}
                wellId={wellId}
                assignment={wells[wellId]}
                primers={primers}
                samples={samples}
                isSelected={selectedWells.includes(wellId)}
                isInDragRect={dragRectWells.has(wellId)}
                primerIndex={wells[wellId].primerPairId ? primerIndexMap.get(wells[wellId].primerPairId!) ?? 0 : 0}
                onMouseDown={(e) => handleMouseDown(wellId, e)}
                onMouseEnter={(e) => handleMouseEnter(wellId, e)}
                onContextMenu={(e) => handleContextMenu(wellId, e)}
              />
            );
          })}
        </div>
      ))}

      {/* Stats */}
      <div className="flex gap-4 mt-2 text-xs text-gray-500">
        <span>
          Assigned: {ALL_WELL_IDS.filter((id) => wells[id].primerPairId || wells[id].sampleId).length} / 96
        </span>
        {selectedWells.length > 0 && (
          <span>Selected: {selectedWells.length}</span>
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
            clearWell(contextMenu.wellId);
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
