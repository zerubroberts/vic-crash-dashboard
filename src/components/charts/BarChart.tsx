'use client';

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { formatNumber } from '@/lib/data-processor';

interface BarChartProps {
  data: Array<{ [key: string]: string | number }>;
  xKey: string;
  yKey: string;
  title?: string;
  color?: string;
  height?: number;
  horizontal?: boolean;
  colorByValue?: boolean;
  gradient?: boolean;
}

export function BarChart({
  data,
  xKey,
  yKey,
  title,
  color = '#3b82f6',
  height = 300,
  horizontal = false,
  colorByValue = false,
  gradient = true,
}: BarChartProps) {
  const maxValue = Math.max(...data.map((d) => d[yKey] as number));

  const getBarColor = (entry: { [key: string]: string | number }, index: number) => {
    if (colorByValue) {
      const value = entry[yKey] as number;
      const intensity = value / maxValue;
      // Red gradient based on value intensity
      const r = Math.round(59 + intensity * (220 - 59));
      const g = Math.round(130 - intensity * 80);
      const b = Math.round(246 - intensity * 200);
      return `rgb(${r}, ${g}, ${b})`;
    }
    if (gradient) {
      const intensity = 0.4 + (index / data.length) * 0.6;
      return `rgba(59, 130, 246, ${intensity})`;
    }
    return color;
  };

  if (horizontal) {
    return (
      <div className="w-full">
        {title && (
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
            {title}
          </h3>
        )}
        <ResponsiveContainer width="100%" height={height}>
          <RechartsBarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-700" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: '#71717a', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: '#e4e4e7' }}
              tickFormatter={(value) => formatNumber(value)}
            />
            <YAxis
              type="category"
              dataKey={xKey}
              tick={{ fill: '#71717a', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={90}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(24, 24, 27, 0.95)',
                border: 'none',
                borderRadius: '8px',
                color: '#fafafa',
              }}
              formatter={(value) => [formatNumber(value as number), 'Crashes']}
            />
            <Bar dataKey={yKey} radius={[0, 4, 4, 0]} animationDuration={1200}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry, index)} />
              ))}
            </Bar>
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-700" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fill: '#71717a', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: '#e4e4e7' }}
          />
          <YAxis
            tick={{ fill: '#71717a', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => formatNumber(value)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(24, 24, 27, 0.95)',
              border: 'none',
              borderRadius: '8px',
              color: '#fafafa',
            }}
            formatter={(value) => [formatNumber(value as number), 'Crashes']}
          />
          <Bar dataKey={yKey} radius={[4, 4, 0, 0]} animationDuration={1200}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry, index)} />
            ))}
          </Bar>
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
