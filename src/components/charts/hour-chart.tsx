'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { HourData } from '@/lib/types';

interface HourChartProps {
  data: HourData[];
}

export function HourChart({ data }: HourChartProps) {
  const peakHour = data.reduce((a, b) => a.crashes > b.crashes ? a : b);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Time of Day Distribution</CardTitle>
        <CardDescription>
          Peak hour: <span className="font-semibold text-foreground">{peakHour.hour}</span> with {peakHour.crashes.toLocaleString()} crashes
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="hourGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="hour" 
                tick={{ fontSize: 10, fill: 'currentColor' }}
                interval={3}
                tickFormatter={(val) => val.split(':')[0]}
              />
              <YAxis 
                tick={{ fontSize: 10, fill: 'currentColor' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '0.5rem',
                }}
                formatter={(value) => [Number(value).toLocaleString(), 'Crashes']}
              />
              <Area
                type="monotone"
                dataKey="crashes"
                stroke="hsl(var(--chart-2))"
                fill="url(#hourGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>🌅 Morning rush (7-9 AM)</span>
            <span>🌆 Evening rush (3-6 PM)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
