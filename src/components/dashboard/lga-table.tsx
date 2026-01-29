"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LgaStat } from "@/types/crash";

interface LgaTableProps {
  data: LgaStat[];
}

export function LgaTable({ data }: LgaTableProps) {
  const topLgas = data.slice(0, 15);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="headline">Top LGAs by Crash Count</CardTitle>
        <CardDescription>
          Local Government Areas with most recorded crashes
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {topLgas.map((lga, index) => {
            const fatalRate = ((lga.fatal / lga.total) * 100);
            const maxTotal = topLgas[0].total;
            const barWidth = (lga.total / maxTotal) * 100;
            
            return (
              <div key={lga.lga} className="group relative">
                <div
                  className="absolute inset-y-0 left-0 rounded bg-blue-500/20 dark:bg-blue-500/30 transition-all group-hover:bg-blue-500/30"
                  style={{ width: `${barWidth}%` }}
                />
                <div className="relative flex items-center justify-between py-2 px-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-muted-foreground w-5">
                      {index + 1}
                    </span>
                    <span className="font-medium text-sm">{lga.lga}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-muted-foreground">
                      {lga.total.toLocaleString()}
                    </span>
                    {lga.fatal > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        fatalRate > 1 ? 'bg-red-500/20 text-red-600 dark:text-red-400' : 'bg-orange-500/20 text-orange-600 dark:text-orange-400'
                      }`}>
                        {lga.fatal} fatal
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
