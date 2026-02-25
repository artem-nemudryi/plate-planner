import { useMemo } from 'react';
import { useStore } from '../../store';
import { getPlateLayout } from '../../utils/wells';
import { getVariableColor, getValueColor, getVariableTextColor } from '../../utils/colors';


export function PrintView() {
  const projectMeta = useStore((s) => s.projectMeta);
  const wells = useStore((s) => s.wells);
  const variables = useStore((s) => s.variables);
  const plateFormat = useStore((s) => s.plateFormat);

  const { rows, cols, wellIds } = useMemo(() => getPlateLayout(plateFormat), [plateFormat]);

  const valueMaps = new Map(
    variables.map((v) => [v.id, new Map(v.values.map((val) => [val.id, val.label]))])
  );

  const assignedCount = wellIds.filter(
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
        <div className="text-xs text-gray-500 mt-1">Format: {plateFormat}-well · Wells assigned: {assignedCount} / {wellIds.length}</div>
      </div>

      {/* Plate map */}
      <div className="mb-6" style={{ maxWidth: '6in' }}>
        <h2 className="text-sm font-bold mb-1">Plate Map</h2>
        <table className="w-full border-collapse text-[7px] leading-tight">
          <thead>
            <tr>
              <th className="w-4 p-0.5"></th>
              {cols.map((col) => (
                <th key={col} className="p-0.5 text-center font-bold text-gray-500 border border-gray-200">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row}>
                <td className="p-0.5 text-center font-bold text-gray-500">{row}</td>
                {cols.map((col) => {
                  const wellId = `${row}${col}`;
                  const w = wells[wellId];
                  // Keep original variable index for correct color
                  const assignedVars = variables
                    .filter((v) => w?.values?.[v.id]);

                  return (
                    <td
                      key={wellId}
                      className="border border-gray-200 p-0 align-middle overflow-hidden"
                      style={{ minWidth: '0.4in', height: '0.4in' }}
                    >
                      {assignedVars.length > 0 ? (
                        <div className="flex flex-col h-full">
                          {assignedVars.map((v) => {
                            const valueId = w.values[v.id];
                            const valIdx = v.values.findIndex((val) => val.id === valueId);
                            const label = valueMaps.get(v.id)?.get(valueId) ?? '';
                            return (
                              <div
                                key={v.id}
                                className="flex items-center justify-center overflow-hidden px-0.5"
                                style={{
                                  flex: 1,
                                  backgroundColor: getValueColor(v.colorIndex, valIdx, v.values.length),
                                  color: getVariableTextColor(v.colorIndex),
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
            {variables.map((v) => (
              <div key={v.id} className="flex items-start gap-2">
                <span
                  className="inline-block w-3 h-3 rounded-sm mt-0.5 shrink-0"
                  style={{ backgroundColor: getVariableColor(v.colorIndex) }}
                />
                <div>
                  <span className="font-semibold text-xs" style={{ color: getVariableTextColor(v.colorIndex) }}>
                    {v.name}:{' '}
                  </span>
                  <span className="inline-flex flex-wrap gap-1">
                    {v.values.map((val, valIdx) => (
                      <span
                        key={val.id}
                        className="text-[10px] px-1 rounded"
                        style={{
                          backgroundColor: getValueColor(v.colorIndex, valIdx, v.values.length),
                          color: getVariableTextColor(v.colorIndex),
                        }}
                      >
                        {val.label}
                      </span>
                    ))}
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
