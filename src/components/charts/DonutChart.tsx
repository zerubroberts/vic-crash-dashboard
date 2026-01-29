'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { formatNumber, formatPercent } from '@/lib/data-processor';

interface DonutChartProps {
  data: Array<{ name: string; value: number; color: string }>;
  title?: string;
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  showLegend?: boolean;
  centerLabel?: {
    value: string | number;
    label: string;
  };
}

export function DonutChart({
  data,
  title,
  height = 300,
  innerRadius = 60,
  outerRadius = 100,
  showLegend = true,
  centerLabel,
}: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { color: string } }> }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      return (
        <div className="bg-zinc-900/95 px-3 py-2 rounded-lg shadow-lg">
          <p className="text-zinc-100 font-medium">{item.name}</p>
          <p className="text-zinc-300 text-sm">
            {formatNumber(item.value)} ({formatPercent(item.value, total)})
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = () => (
    <div className="flex flex-wrap justify-center gap-4 mt-4">
      {data.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            {entry.name}
          </span>
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {formatPercent(entry.value, total)}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          {title}
        </h3>
      )}
      <div className="relative">
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              paddingAngle={2}
              dataKey="value"
              animationBegin={0}
              animationDuration={1200}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {centerLabel && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                {typeof centerLabel.value === 'number' ? formatNumber(centerLabel.value) : centerLabel.value}
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {centerLabel.label}
              </p>
            </div>
          </div>
        )}
      </div>
      {showLegend && renderLegend()}
    </div>
  );
}
