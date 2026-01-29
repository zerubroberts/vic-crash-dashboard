'use client';

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatNumber } from '@/lib/data-processor';

interface TimeSeriesChartProps {
  data: Array<{ [key: string]: string | number }>;
  xKey: string;
  yKey: string;
  title?: string;
  color?: string;
  gradientId?: string;
  height?: number;
  showGrid?: boolean;
}

export function TimeSeriesChart({
  data,
  xKey,
  yKey,
  title,
  color = '#3b82f6',
  gradientId = 'colorValue',
  height = 300,
  showGrid = true,
}: TimeSeriesChartProps) {
  const yDomain = useMemo(() => {
    const values = data.map((d) => d[yKey] as number);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = (max - min) * 0.1;
    return [Math.max(0, min - padding), max + padding];
  }, [data, yKey]);

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-700" />
          )}
          <XAxis
            dataKey={xKey}
            tick={{ fill: '#71717a', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: '#e4e4e7' }}
          />
          <YAxis
            domain={yDomain}
            tick={{ fill: '#71717a', fontSize: 12 }}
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
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}
            formatter={(value) => [formatNumber(value as number), 'Crashes']}
            labelStyle={{ color: '#a1a1aa' }}
          />
          <Area
            type="monotone"
            dataKey={yKey}
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
