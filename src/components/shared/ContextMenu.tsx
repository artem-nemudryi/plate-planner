import { useEffect, useRef } from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  wellId: string;
  onClose: () => void;
  onClear: () => void;
  onClearSelected: () => void;
  onFillRow: () => void;
  onFillColumn: () => void;
  hasSelection: boolean;
}

export function ContextMenu({
  x, y, wellId, onClose, onClear, onClearSelected, onFillRow, onFillColumn, hasSelection,
}: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[180px]"
      style={{ left: x, top: y }}
    >
      <div className="px-3 py-1 text-xs text-gray-400 font-medium">Well {wellId}</div>
      <button onClick={onClear} className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100">
        Clear well
      </button>
      {hasSelection && (
        <button onClick={onClearSelected} className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100">
          Clear selected wells
        </button>
      )}
      <hr className="my-1 border-gray-100" />
      <button onClick={onFillRow} className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100">
        Fill row →
      </button>
      <button onClick={onFillColumn} className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100">
        Fill column ↓
      </button>
    </div>
  );
}
