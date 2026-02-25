import { useRef } from 'react';
import { useStore } from '../../store';
import { exportPlateMapCSV, downloadCSV } from '../../utils/csv';
import { downloadFile } from '../../utils/export';
import { getPlateLayout } from '../../utils/wells';

export function ExportPanel() {
  const variables = useStore((s) => s.variables);
  const wells = useStore((s) => s.wells);
  const projectMeta = useStore((s) => s.projectMeta);
  const plateFormat = useStore((s) => s.plateFormat);
  const loadProject = useStore((s) => s.loadProject);
  const getProject = useStore((s) => s.getProject);
  const clearAllWells = useStore((s) => s.clearAllWells);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const today = new Date().toISOString().slice(0, 10);

  const handleExportPlateMap = () => {
    const { wellIds } = getPlateLayout(plateFormat);
    const csv = exportPlateMapCSV(wells, variables, wellIds);
    downloadCSV(csv, `plate-map-${today}.csv`);
  };

  const handleSaveProject = () => {
    const project = getProject();
    const json = JSON.stringify(project, null, 2);
    downloadFile(json, `plate-planner-${today}.json`, 'application/json');
  };

  const handleLoadProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const project = JSON.parse(ev.target?.result as string);
        loadProject(project);
      } catch {
        alert('Invalid project file');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-semibold text-sm text-gray-700">Export & Project</h3>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-gray-500">CSV Export</span>
        <button
          onClick={handleExportPlateMap}
          className="bg-green-500 text-white text-sm px-3 py-1.5 rounded hover:bg-green-600 text-left"
        >
          Download Plate Map CSV
        </button>
        <p className="text-xs text-gray-400">
          Columns: Well, Row, Col, then one column per variable
        </p>
      </div>

      <div className="flex flex-col gap-2 border-t border-gray-200 pt-3">
        <span className="text-xs font-medium text-gray-500">Print / PDF ({today})</span>
        {projectMeta.projectName && (
          <div className="text-xs text-gray-600">{projectMeta.projectName}</div>
        )}
        <button
          onClick={() => window.print()}
          className="bg-gray-600 text-white text-sm px-3 py-1.5 rounded hover:bg-gray-700 text-left"
        >
          Print / Save as PDF
        </button>
      </div>

      <div className="flex flex-col gap-2 border-t border-gray-200 pt-3">
        <span className="text-xs font-medium text-gray-500">Project File</span>
        <button
          onClick={handleSaveProject}
          className="bg-blue-500 text-white text-sm px-3 py-1.5 rounded hover:bg-blue-600 text-left"
        >
          Save Project (JSON)
        </button>
        <div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-500 text-white text-sm px-3 py-1.5 rounded hover:bg-blue-600 text-left"
          >
            Load Project (JSON)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleLoadProject}
            className="hidden"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-gray-200 pt-3">
        <span className="text-xs font-medium text-gray-500">Reset</span>
        <button
          onClick={() => {
            if (confirm('Clear all well assignments?')) clearAllWells();
          }}
          className="bg-red-500 text-white text-sm px-3 py-1.5 rounded hover:bg-red-600 text-left"
        >
          Clear All Wells
        </button>
      </div>
    </div>
  );
}
