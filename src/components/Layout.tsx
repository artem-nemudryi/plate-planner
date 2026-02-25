import { useEffect } from 'react';
import { useStore } from '../store';
import { Sidebar } from './sidebar/Sidebar';
import { PlateGrid } from './plate/PlateGrid';
import { PrintView } from './print/PrintView';

export function Layout() {
  const clearSelection = useStore((s) => s.clearSelection);
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const setPaintMode = useStore((s) => s.setPaintMode);
  const copyWells = useStore((s) => s.copyWells);
  const pasteWells = useStore((s) => s.pasteWells);
  const selectedWells = useStore((s) => s.selectedWells);
  const clipboard = useStore((s) => s.clipboard);
  const projectMeta = useStore((s) => s.projectMeta);
  const setProjectMeta = useStore((s) => s.setProjectMeta);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Skip if focus is inside a text input
      const tag = (e.target as HTMLElement).tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA';

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault(); undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault(); redo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'c' && !isEditing) {
        e.preventDefault(); copyWells(selectedWells);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'v' && !isEditing) {
        e.preventDefault(); pasteWells();
      }
      if (e.key === 'Escape') {
        clearSelection();
        setPaintMode(null);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, clearSelection, setPaintMode, copyWells, pasteWells, selectedWells]);

  return (
    <>
      <div className="flex h-screen bg-gray-50 screen-only">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between no-print">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <input
                type="text"
                value={projectMeta.projectName}
                onChange={(e) => setProjectMeta({ projectName: e.target.value })}
                placeholder="Project name"
                className="text-lg font-bold text-gray-800 bg-transparent border-transparent border rounded px-1 hover:border-gray-300 focus:border-blue-400 focus:outline-none w-48"
              />
              <input
                type="text"
                value={projectMeta.experimentName}
                onChange={(e) => setProjectMeta({ experimentName: e.target.value })}
                placeholder="Experiment name"
                className="text-sm text-gray-700 bg-transparent border-transparent border rounded px-1 hover:border-gray-300 focus:border-blue-400 focus:outline-none w-40"
              />
              <input
                type="text"
                value={projectMeta.operator}
                onChange={(e) => setProjectMeta({ operator: e.target.value })}
                placeholder="Operator"
                className="text-sm text-gray-500 bg-transparent border-transparent border rounded px-1 hover:border-gray-300 focus:border-blue-400 focus:outline-none w-32"
              />
              <input
                type="text"
                value={projectMeta.description}
                onChange={(e) => setProjectMeta({ description: e.target.value })}
                placeholder="Description"
                className="text-sm text-gray-500 bg-transparent border-transparent border rounded px-1 hover:border-gray-300 focus:border-blue-400 focus:outline-none flex-1 min-w-0"
              />
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500 ml-4 shrink-0">
              <span>Ctrl+Z: Undo</span>
              <span>Ctrl+Shift+Z: Redo</span>
              <span>Ctrl+C: Copy</span>
              <span>Ctrl+V: Paste</span>
              <span>Esc: Clear</span>
              {clipboard && (
                <span className="text-blue-500 font-medium">
                  {clipboard.sourceWellIds.length} well{clipboard.sourceWellIds.length > 1 ? 's' : ''} copied
                </span>
              )}
            </div>
          </header>

          {/* Plate area */}
          <div className="flex-1 overflow-auto p-6" onClick={() => clearSelection()}>
            <div className="max-w-4xl mx-auto">
              <PlateGrid />
            </div>
          </div>
        </main>
      </div>

      {/* Print-only view */}
      <PrintView />
    </>
  );
}
