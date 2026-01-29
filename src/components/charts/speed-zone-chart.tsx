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
import type { SpeedData } from '@/lib/types';

interface SpeedZoneChartProps {
  data: SpeedData[];
}

const getSpeedColor = (zone: string): string => {
  const speed = parseInt(zone);
  if (speed <= 40) return '#22c55e';      // Green - slow zones
  if (speed <= 60) return '#84cc16';      // Light green
  if (speed <= 80) return '#eab308';      // Yellow
  if (speed <= 100) return '#f97316';     // Orange
  return '#ef4444';                        // Red - high speed
};

export function SpeedZoneChart({ data }: SpeedZoneChartProps) {
  const chartData = data
    .filter(d => {
      const speed = parseInt(d.zone);
      return !isNaN(speed) && speed > 0;
    })
    .map(d => ({
      zone: d.zone.replace(' km/hr', '').replace('km/hr', ''),
      count: d.count,
      fullZone: d.zone,
    }))
    .slice(0, 10);

  const mostDangerous = chartData.reduce((a, b) => a.count > b.count ? a : b, chartData[0]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Speed Zones</CardTitle>
        <CardDescription>
          Most crashes occur in <span className="font-semibold text-foreground">{mostDangerous?.fullZone}</span> zones
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted" />
              <XAxis 
                dataKey="zone"
                tick={{ fontSize: 10, fill: 'currentColor' }}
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
                formatter={(value, _name, props) => [
                  Number(value).toLocaleString(),
                  `${(props as any).payload.fullZone}`,
                ]}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`}
                    fill={getSpeedColor(entry.zone)}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-between mt-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-muted-foreground">≤40</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-lime-500" />
            <span className="text-muted-foreground">50-60</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            <span className="text-muted-foreground">70-80</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-500" />
            <span className="text-muted-foreground">100</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-muted-foreground">110+</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
