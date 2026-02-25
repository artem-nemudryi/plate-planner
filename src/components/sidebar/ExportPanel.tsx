import { useMemo, useRef } from 'react';
import { useStore } from '../../store';
import { exportPlateMapCSV, exportMastermixCSV, generateQuantStudioCSV, downloadCSV } from '../../utils/csv';
import { computeMastermix } from '../../utils/calculations';
import { generateLabRecord, generateLabRecordTSV, downloadFile } from '../../utils/export';

export function ExportPanel() {
  const primers = useStore((s) => s.primerPairs);
  const samples = useStore((s) => s.samples);
  const setups = useStore((s) => s.reactionSetups);
  const wells = useStore((s) => s.wells);
  const defaultSetupId = useStore((s) => s.defaultSetupId);
  const extraReactions = useStore((s) => s.extraReactions);
  const loadProject = useStore((s) => s.loadProject);
  const getProject = useStore((s) => s.getProject);
  const clearAllWells = useStore((s) => s.clearAllWells);
  const projectMeta = useStore((s) => s.projectMeta);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const defaultSetup = setups.find((s) => s.id === defaultSetupId);

  const mastermixResults = useMemo(() => {
    if (!defaultSetup) return [];
    const usedPrimerIds = new Set<string>();
    for (const w of Object.values(wells)) {
      if (w.primerPairId) usedPrimerIds.add(w.primerPairId);
    }
    return primers
      .filter((p) => usedPrimerIds.has(p.id))
      .map((p) => computeMastermix(p.id, p.name, wells, defaultSetup, extraReactions));
  }, [primers, wells, defaultSetup, extraReactions]);

  const handleExportPlateMap = () => {
    const csv = exportPlateMapCSV(wells, primers, samples, setups);
    downloadCSV(csv, 'plate-map.csv');
  };

  const handleExportMastermix = () => {
    const csv = exportMastermixCSV(mastermixResults);
    downloadCSV(csv, 'mastermix.csv');
  };

  const handleExportQuantStudio = () => {
    const csv = generateQuantStudioCSV(wells, primers, samples);
    downloadCSV(csv, 'sample-setup.txt');
  };

  const handleSaveProject = () => {
    const project = getProject();
    const json = JSON.stringify(project, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qpcr-project.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLabRecord = () => {
    const text = generateLabRecord(projectMeta, wells, primers, samples, mastermixResults);
    navigator.clipboard.writeText(text);
  };

  const handleDownloadLabRecordTSV = () => {
    const tsv = generateLabRecordTSV(projectMeta, wells, primers, samples, mastermixResults);
    downloadFile(tsv, 'lab-record.tsv', 'text/tab-separated-values');
  };

  const today = new Date().toISOString().slice(0, 10);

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
        <button
          onClick={handleExportMastermix}
          disabled={!defaultSetup}
          className="bg-green-500 text-white text-sm px-3 py-1.5 rounded hover:bg-green-600 text-left disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Download Mastermix CSV
        </button>
        <button
          onClick={handleExportQuantStudio}
          className="bg-green-500 text-white text-sm px-3 py-1.5 rounded hover:bg-green-600 text-left"
        >
          Download QuantStudio Sample Setup
        </button>
      </div>

      <div className="flex flex-col gap-2 border-t border-gray-200 pt-3">
        <span className="text-xs font-medium text-gray-500">Lab Journal ({today})</span>
        <button
          onClick={handleCopyLabRecord}
          className="bg-purple-500 text-white text-sm px-3 py-1.5 rounded hover:bg-purple-600 text-left"
        >
          Copy Lab Record to Clipboard
        </button>
        <button
          onClick={handleDownloadLabRecordTSV}
          className="bg-purple-500 text-white text-sm px-3 py-1.5 rounded hover:bg-purple-600 text-left"
        >
          Download Lab Record (TSV)
        </button>
        <button
          onClick={handlePrint}
          className="bg-gray-600 text-white text-sm px-3 py-1.5 rounded hover:bg-gray-700 text-left"
        >
          Print Lab Record (PDF)
        </button>
      </div>

      <div className="flex flex-col gap-2 border-t border-gray-200 pt-3">
        <span className="text-xs font-medium text-gray-500">Project</span>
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
          onClick={clearAllWells}
          className="bg-red-500 text-white text-sm px-3 py-1.5 rounded hover:bg-red-600 text-left"
        >
          Clear All Wells
        </button>
      </div>
    </div>
  );
}
