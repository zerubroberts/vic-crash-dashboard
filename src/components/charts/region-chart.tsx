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
import type { RegionData } from '@/lib/types';

interface RegionChartProps {
  data: RegionData[];
}

const REGION_COLORS: Record<string, string> = {
  'INNER METRO': '#3b82f6',
  'OUTER METRO': '#6366f1',
  'METRO': '#8b5cf6',
  'GIPPSLAND': '#22c55e',
  'HUME': '#f59e0b',
  'WESTERN': '#ef4444',
  'NORTH EAST': '#14b8a6',
  'SOUTH WEST': '#ec4899',
};

export function RegionChart({ data }: RegionChartProps) {
  const chartData = data.slice(0, 8).map(d => ({
    region: d.region,
    crashes: d.crashes,
    fatalities: d.fatalities,
    serious: d.serious,
    fatalityRate: ((d.fatalities / d.crashes) * 100).toFixed(2),
  }));

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-lg">Regional Distribution</CardTitle>
        <CardDescription>
          Crash statistics by VicRoads region
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted" />
              <XAxis 
                dataKey="region"
                tick={{ fontSize: 10, fill: 'currentColor' }}
                angle={-30}
                textAnchor="end"
                height={60}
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
                formatter={(value, name) => [
                  Number(value).toLocaleString(),
                  String(name).charAt(0).toUpperCase() + String(name).slice(1),
                ]}
                labelFormatter={(label) => `Region: ${label}`}
              />
              <Bar 
                dataKey="crashes" 
                name="Total Crashes"
                radius={[4, 4, 0, 0]}
                fill="hsl(var(--chart-1))"
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`}
                    fill={REGION_COLORS[entry.region] || 'hsl(var(--chart-1))'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        {/* Fatal Rate Table */}
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-2">Fatality Rates by Region</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {chartData.slice(0, 8).map((region) => (
              <div 
                key={region.region} 
                className="p-2 bg-muted/50 rounded-lg text-center"
              >
                <p className="text-xs text-muted-foreground truncate">{region.region}</p>
                <p className="text-sm font-bold" style={{ color: REGION_COLORS[region.region] }}>
                  {region.fatalityRate}%
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {region.fatalities} fatal
                </p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
