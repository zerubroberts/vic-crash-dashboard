'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { TopRoad } from '@/lib/types';

interface DangerousRoadsTableProps {
  data: TopRoad[];
}

export function DangerousRoadsTable({ data }: DangerousRoadsTableProps) {
  const getRiskLevel = (fatalities: number, serious: number) => {
    const score = fatalities * 3 + serious;
    if (score > 100) return { label: 'Critical', color: 'bg-red-500' };
    if (score > 50) return { label: 'High', color: 'bg-orange-500' };
    if (score > 20) return { label: 'Elevated', color: 'bg-yellow-500' };
    return { label: 'Moderate', color: 'bg-blue-500' };
  };

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <span>🚨</span>
          Most Dangerous Roads
        </CardTitle>
        <CardDescription>
          Roads with highest combined fatalities and serious injuries
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 font-medium text-muted-foreground">Rank</th>
                <th className="text-left py-2 font-medium text-muted-foreground">Road Name</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Total Crashes</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Fatalities</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Serious Injuries</th>
                <th className="text-center py-2 font-medium text-muted-foreground">Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 15).map((road, index) => {
                const risk = getRiskLevel(road.fatalities, road.serious);
                return (
                  <tr 
                    key={road.road} 
                    className="border-b border-border/50 hover:bg-muted/50 transition-colors"
                  >
                    <td className="py-2.5">
                      <span className={`
                        inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold
                        ${index < 3 ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' : 'bg-muted text-muted-foreground'}
                      `}>
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-2.5 font-medium">
                      {road.road}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {road.crashes.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-red-600 dark:text-red-400 font-semibold">
                      {road.fatalities}
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-amber-600 dark:text-amber-400 font-semibold">
                      {road.serious.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-center">
                      <Badge variant="secondary" className={`${risk.color} text-white text-[10px]`}>
                        {risk.label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div className="text-sm">
              <p className="font-medium text-amber-800 dark:text-amber-300">Key Insight</p>
              <p className="text-muted-foreground mt-1">
                Major highways and arterial roads dominate this list. Consider alternative routes 
                during peak hours, and exercise extra caution in these high-risk corridors.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
