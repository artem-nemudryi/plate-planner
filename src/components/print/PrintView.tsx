import { useStore } from '../../store';
import { ROWS, COLS, ALL_WELL_IDS } from '../../utils/wells';
import { getColor } from '../../utils/colors';

export function PrintView() {
  const projectMeta = useStore((s) => s.projectMeta);
  const wells = useStore((s) => s.wells);
  const variables = useStore((s) => s.variables);

  // Build value lookup maps
  const valueMaps = new Map(
    variables.map((v) => [v.id, new Map(v.values.map((val) => [val.id, val.label]))])
  );

  const assignedCount = ALL_WELL_IDS.filter(
    (id) => Object.keys(wells[id]?.values ?? {}).length > 0,
  ).length;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="hidden print:block p-4 text-sm">
      {/* Header */}
      <div className="mb-4 border-b border-gray-300 pb-3">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold">
              {projectMeta.projectName || 'Plate Experiment'}
            </h1>
            {projectMeta.experimentName && (
              <div className="text-base text-gray-700">{projectMeta.experimentName}</div>
            )}
          </div>
          <div className="text-right text-xs text-gray-500">
            <div>Date: {today}</div>
            {projectMeta.operator && <div>Operator: {projectMeta.operator}</div>}
          </div>
        </div>
        {projectMeta.description && (
          <div className="text-xs text-gray-600 mt-1">{projectMeta.description}</div>
        )}
        <div className="text-xs text-gray-500 mt-1">
          Wells assigned: {assignedCount} / 96
        </div>
      </div>

      {/* Plate map */}
      <div className="mb-6" style={{ maxWidth: '6in' }}>
        <h2 className="text-sm font-bold mb-1">Plate Map</h2>
        <table className="w-full border-collapse text-[7px] leading-tight">
          <thead>
            <tr>
              <th className="w-4 p-0.5"></th>
              {COLS.map((col) => (
                <th key={col} className="p-0.5 text-center font-bold text-gray-500 border border-gray-200">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row}>
                <td className="p-0.5 text-center font-bold text-gray-500">{row}</td>
                {COLS.map((col) => {
                  const wellId = `${row}${col}`;
                  const w = wells[wellId];
                  const assignedVars = variables.filter((v) => w?.values?.[v.id]);

                  return (
                    <td
                      key={wellId}
                      className="border border-gray-200 p-0 align-middle overflow-hidden"
                      style={{ minWidth: '0.4in', height: '0.4in' }}
                    >
                      {assignedVars.length > 0 ? (
                        <div className="flex flex-col h-full">
                          {assignedVars.map((v, idx) => {
                            const valueId = w.values[v.id];
                            const label = valueMaps.get(v.id)?.get(valueId) ?? '';
                            return (
                              <div
                                key={v.id}
                                className="flex items-center justify-center overflow-hidden px-0.5"
                                style={{
                                  flex: 1,
                                  backgroundColor: getColor(v.id, idx),
                                  color: 'white',
                                  fontSize: '6px',
                                  lineHeight: '1',
                                }}
                              >
                                <span className="truncate">{label}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Variable legend */}
      {variables.length > 0 && (
        <div>
          <h2 className="text-sm font-bold mb-2">Variable Legend</h2>
          <div className="space-y-2">
            {variables.map((v, idx) => (
              <div key={v.id} className="flex items-start gap-2">
                <span
                  className="inline-block w-3 h-3 rounded-sm mt-0.5 shrink-0"
                  style={{ backgroundColor: getColor(v.id, idx) }}
                />
                <div>
                  <span className="font-medium text-xs">{v.name}: </span>
                  <span className="text-xs text-gray-600">
                    {v.values.map((val) => val.label).join(', ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
