'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from 'recharts';
import type { YearData } from '@/lib/types';

interface TimeSeriesChartProps {
  data: YearData[];
}

export function TimeSeriesChart({ data }: TimeSeriesChartProps) {
  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-xl">Crash Trends Over Time</CardTitle>
        <CardDescription>
          Annual crash statistics from {data[0]?.year} to {data[data.length - 1]?.year}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="crashGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fatalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="seriousGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="year" 
                className="text-xs fill-muted-foreground"
                tick={{ fill: 'currentColor' }}
              />
              <YAxis 
                className="text-xs fill-muted-foreground"
                tick={{ fill: 'currentColor' }}
                tickFormatter={(value) => value.toLocaleString()}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '0.5rem',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                formatter={(value) => Number(value).toLocaleString()}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="crashes"
                name="Total Crashes"
                stroke="hsl(var(--chart-1))"
                fill="url(#crashGradient)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="serious"
                name="Serious Injuries"
                stroke="#f59e0b"
                fill="url(#seriousGradient)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="fatalities"
                name="Fatalities"
                stroke="#ef4444"
                fill="url(#fatalGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
