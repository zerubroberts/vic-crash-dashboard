'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { Demographics } from '@/lib/types';

interface DemographicsChartProps {
  data: Demographics;
}

export function DemographicsChart({ data }: DemographicsChartProps) {
  const genderData = [
    { name: 'Male', value: data.male, color: '#3b82f6' },
    { name: 'Female', value: data.female, color: '#ec4899' },
  ];

  const totalGender = data.male + data.female;
  const totalDrivers = data.youngDrivers + data.oldDrivers;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Demographics</CardTitle>
        <CardDescription>
          Gender and age group distribution
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {/* Gender Distribution */}
          <div>
            <h4 className="text-sm font-medium text-center mb-2">Gender</h4>
            <div className="h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderData}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    dataKey="value"
                  >
                    {genderData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '0.5rem',
                    }}
                    formatter={(value) => Number(value).toLocaleString()}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-2 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span>Male {((data.male / totalGender) * 100).toFixed(0)}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-pink-500" />
                <span>Female {((data.female / totalGender) * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          {/* Age Groups */}
          <div>
            <h4 className="text-sm font-medium text-center mb-2">At-Risk Drivers</h4>
            <div className="space-y-3 mt-4">
              <div className="p-3 bg-orange-50 dark:bg-orange-950/30 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">👤</span>
                  <span className="text-xs text-muted-foreground">Young (18-25)</span>
                </div>
                <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                  {data.youngDrivers.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">👴</span>
                  <span className="text-xs text-muted-foreground">Senior (75+)</span>
                </div>
                <p className="text-lg font-bold text-purple-600 dark:text-purple-400">
                  {data.oldDrivers.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Young drivers (18-25)</span> are significantly overrepresented in crash statistics, 
            accounting for a disproportionate share of serious incidents.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
