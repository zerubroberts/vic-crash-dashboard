"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SpeedZoneStat } from "@/types/crash";

interface SpeedZoneChartProps {
  data: SpeedZoneStat[];
}

export function SpeedZoneChart({ data }: SpeedZoneChartProps) {
  // Sort by numeric speed value
  const chartData = data
    .map((d) => {
      const speed = parseInt(d.zone) || 0;
      return {
        ...d,
        speed,
        zone: d.zone.replace(" km/hr", ""),
      };
    })
    .filter((d) => d.speed > 0)
    .sort((a, b) => a.speed - b.speed);

  const getZoneColor = (speed: number) => {
    if (speed <= 40) return "hsl(160, 60%, 40%)";
    if (speed <= 60) return "hsl(120, 50%, 45%)";
    if (speed <= 80) return "hsl(45, 70%, 50%)";
    if (speed <= 100) return "hsl(30, 70%, 50%)";
    return "hsl(0, 70%, 50%)";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="headline">Speed Zone Analysis</CardTitle>
        <CardDescription>
          60 km/h zones have most crashes
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis
                dataKey="zone"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: "hsl(var(--border))" }}
              />
              <YAxis
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value) => [Number(value).toLocaleString() + " crashes", ""]}
                labelFormatter={(zone) => `${zone} km/h zone`}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getZoneColor(entry.speed)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
