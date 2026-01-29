'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import type { SeverityData } from '@/lib/types';

interface SeverityChartProps {
  data: SeverityData[];
}

const SEVERITY_COLORS: Record<string, string> = {
  'Fatal accident': '#dc2626',
  'Serious injury accident': '#f59e0b',
  'Other injury accident': '#3b82f6',
  'Non injury accident': '#22c55e',
};

const SEVERITY_ORDER = [
  'Fatal accident',
  'Serious injury accident',
  'Other injury accident',
  'Non injury accident',
];

export function SeverityChart({ data }: SeverityChartProps) {
  const sortedData = [...data].sort((a, b) => {
    const aIndex = SEVERITY_ORDER.indexOf(a.severity);
    const bIndex = SEVERITY_ORDER.indexOf(b.severity);
    return aIndex - bIndex;
  });

  const total = sortedData.reduce((sum, d) => sum + d.count, 0);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Crash Severity</CardTitle>
        <CardDescription>
          Distribution by outcome severity
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sortedData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                dataKey="count"
                nameKey="severity"
              >
                {sortedData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={SEVERITY_COLORS[entry.severity] || '#6b7280'}
                    stroke="hsl(var(--background))"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '0.5rem',
                }}
                formatter={(value, name) => [
                  `${Number(value).toLocaleString()} (${((Number(value) / total) * 100).toFixed(1)}%)`,
                  String(name),
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {sortedData.map((item) => (
            <div key={item.severity} className="flex items-center gap-2 text-xs">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: SEVERITY_COLORS[item.severity] || '#6b7280' }}
              />
              <span className="text-muted-foreground truncate">
                {item.severity.replace(' accident', '')}
              </span>
              <span className="font-medium ml-auto">
                {((item.count / total) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
