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
import type { LightData } from '@/lib/types';

interface LightConditionsChartProps {
  data: LightData[];
}

const LIGHT_COLORS: Record<string, string> = {
  'Day': '#fbbf24',
  'Dark Street lights on': '#6366f1',
  'Dark No street lights': '#1e1b4b',
  'Dark Street lights off': '#3730a3',
  'Dark Street lights unknown': '#4f46e5',
  'Dusk/Dawn': '#f97316',
  'Unknown': '#9ca3af',
};

export function LightConditionsChart({ data }: LightConditionsChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const darkConditions = data
    .filter(d => d.condition.toLowerCase().includes('dark'))
    .reduce((sum, d) => sum + d.count, 0);
  
  const chartData = data.slice(0, 6).map(d => ({
    condition: d.condition.length > 20 ? d.condition.slice(0, 18) + '...' : d.condition,
    fullCondition: d.condition,
    count: d.count,
    percentage: ((d.count / total) * 100).toFixed(1),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Light Conditions</CardTitle>
        <CardDescription>
          <span className="text-amber-500 font-medium">{((darkConditions / total) * 100).toFixed(1)}%</span> of crashes occur in dark conditions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={chartData} 
              layout="vertical"
              margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-muted" />
              <XAxis 
                type="number"
                tick={{ fontSize: 10, fill: 'currentColor' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <YAxis 
                type="category"
                dataKey="condition"
                tick={{ fontSize: 9, fill: 'currentColor' }}
                width={100}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '0.5rem',
                }}
                formatter={(value, _name, props) => [
                  `${Number(value).toLocaleString()} (${(props as any).payload.percentage}%)`,
                  (props as any).payload.fullCondition,
                ]}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`}
                    fill={LIGHT_COLORS[entry.fullCondition] || '#6b7280'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-4 mt-4 p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg">
          <div className="text-2xl">🌙</div>
          <div className="text-xs">
            <p className="font-medium text-foreground">Night driving risk</p>
            <p className="text-muted-foreground">
              {darkConditions.toLocaleString()} crashes in low-light conditions
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
