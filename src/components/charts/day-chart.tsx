'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { DayData } from '@/lib/types';

interface DayChartProps {
  data: DayData[];
}

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  '#f59e0b',
  '#ef4444',
];

export function DayChart({ data }: DayChartProps) {
  const maxCrashes = Math.max(...data.map(d => d.crashes));
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Day of Week</CardTitle>
        <CardDescription>
          Crash distribution across weekdays
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-muted" />
              <XAxis 
                type="number"
                tick={{ fontSize: 10, fill: 'currentColor' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <YAxis 
                type="category"
                dataKey="day"
                tick={{ fontSize: 11, fill: 'currentColor' }}
                width={80}
                tickFormatter={(val) => val.slice(0, 3)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '0.5rem',
                }}
                formatter={(value) => [Number(value).toLocaleString(), 'Crashes']}
              />
              <Bar 
                dataKey="crashes" 
                radius={[0, 4, 4, 0]}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.crashes === maxCrashes ? '#ef4444' : COLORS[index % COLORS.length]}
                    fillOpacity={entry.crashes === maxCrashes ? 1 : 0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Friday</span> sees the highest crash rate, 
            likely due to end-of-week fatigue and increased traffic.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
