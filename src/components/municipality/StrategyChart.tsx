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
    <div>
      <h3 className="text-base font-bold">Impacto por estrategia</h3>
      <div className="mt-3 w-full flex flex-col justify-center">
        <ResponsiveContainer width="100%" height={20}>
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
                    ? [10, 10, 10, 10]
                    : index === 0
                      ? [10, 0, 0, 10]
                      : index === chartData.keys.length - 1
                        ? [0, 10, 10, 0]
                        : [0, 0, 0, 0]
                }
              />
            ))}
          </BarChart>
        </ResponsiveContainer>

        {/* Custom legend */}
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
          {chartData.keys.map((key, i) => (
            <div key={key} className="flex items-center gap-2 text-sm" style={{ color: 'var(--ui-card-text-soft)' }}>
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: STRATEGY_COLORS[i % STRATEGY_COLORS.length] }}
              />
              <span>{key}: <b style={{ color: 'var(--ui-card-text)' }}>{chartData.data[0]?.[key] ?? 0}</b></span>
            </div>
          ))}
        </div>
      </div>
    </div>

  );
}
