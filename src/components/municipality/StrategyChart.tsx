import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { Municipality } from '../../lib/dataParser';
import { STRATEGY_COLORS } from '../../theme/palette';

interface ChartResult {
  data: Record<string, string | number>[];
  keys: string[];
}

/** Stacked bar with the students of a municipality by strategy. */
export default function StrategyChart({ municipality }: { municipality: Municipality }) {
  const chartData = useMemo<ChartResult>(() => {
    const countMap: Record<string, number> = {};
    municipality.institutions.forEach(inst => {
      inst.programas.forEach(p => {
        const g = p.estrategia || 'OTROS';
        countMap[g] = (countMap[g] || 0) + p.total;
      });
    });

    const keys = Object.keys(countMap);
    return {
      data: [{ name: 'Estrategias', ...countMap }],
      keys,
    };
  }, [municipality]);

  if (chartData.keys.length === 0) return null;

  return (
    <div className="space-y-4">
      <h3 className="font-mono text-caption uppercase opacity-50 tracking-widest" style={{ color: 'var(--ui-label-bright)' }}>Impacto por Estrategia</h3>
      <div className="w-full glass rounded-xl p-4 flex flex-col justify-center">
        <ResponsiveContainer width="100%" height={24}>
          <BarChart data={chartData.data} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" hide />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.0)' }}
              contentStyle={{
                backgroundColor: 'var(--ui-tooltip-bg)',
                border: '1px solid var(--ui-tooltip-border)',
                borderRadius: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                color: 'var(--ui-title)',
              }}
              itemStyle={{ color: 'var(--ui-tooltip-item)' }}
            />
            {chartData.keys.map((key, index) => (
              <Bar
                key={key}
                dataKey={key}
                stackId="a"
                fill={STRATEGY_COLORS[index % STRATEGY_COLORS.length]}
                radius={
                  chartData.keys.length === 1
                    ? [4, 4, 4, 4]
                    : index === 0
                      ? [4, 0, 0, 4]
                      : index === chartData.keys.length - 1
                        ? [0, 4, 4, 0]
                        : [0, 0, 0, 0]
                }
              />
            ))}
          </BarChart>
        </ResponsiveContainer>

        {/* Custom legend */}
        <div className="mt-6 flex flex-wrap gap-3">
          {chartData.keys.map((key, i) => (
            <div key={key} className="flex items-center gap-2 font-mono text-caption" style={{ color: 'var(--ui-legend-text)' }}>
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: STRATEGY_COLORS[i % STRATEGY_COLORS.length] }}
              />
              <span>{key}: {chartData.data[0]?.[key] ?? 0}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

  );
}
