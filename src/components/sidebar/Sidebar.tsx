import { useStore, type SidebarTab } from '../../store';
import { PrimersPanel } from './PrimersPanel';
import { SamplesPanel } from './SamplesPanel';
import { SetupsPanel } from './SetupsPanel';
import { CalculatePanel } from './CalculatePanel';
import { ExportPanel } from './ExportPanel';

const TABS: { id: SidebarTab; label: string }[] = [
  { id: 'primers', label: 'Primers' },
  { id: 'samples', label: 'Samples' },
  { id: 'setups', label: 'Setups' },
  { id: 'calculate', label: 'Calculate' },
  { id: 'export', label: 'Export' },
];

export function Sidebar() {
  const activeTab = useStore((s) => s.activeTab);
  const setActiveTab = useStore((s) => s.setActiveTab);

  return (
    <div className="w-80 border-r border-gray-200 bg-white flex flex-col h-full no-print">
      {/* Tab bar */}
      <div className="flex border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-2 py-2 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === 'primers' && <PrimersPanel />}
        {activeTab === 'samples' && <SamplesPanel />}
        {activeTab === 'setups' && <SetupsPanel />}
        {activeTab === 'calculate' && <CalculatePanel />}
        {activeTab === 'export' && <ExportPanel />}
      </div>
    </div>
  );
}
