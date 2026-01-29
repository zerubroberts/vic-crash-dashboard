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
import { HourStat } from "@/types/crash";

interface HourChartProps {
  data: HourStat[];
}

export function HourChart({ data }: HourChartProps) {
  const maxCount = Math.max(...data.map((d) => d.count));

  const getBarColor = (count: number) => {
    const intensity = count / maxCount;
    if (intensity > 0.8) return "hsl(0, 70%, 50%)";
    if (intensity > 0.6) return "hsl(30, 70%, 50%)";
    if (intensity > 0.4) return "hsl(45, 70%, 50%)";
    return "hsl(220, 60%, 50%)";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="headline">Crashes by Hour</CardTitle>
        <CardDescription>
          Peak hours: 3-6 PM (school pickup & commute)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis
                dataKey="hour"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickFormatter={(h) => (h % 4 === 0 ? `${h}:00` : "")}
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
                labelFormatter={(hour) => `${hour}:00 - ${hour}:59`}
                formatter={(value) => [Number(value).toLocaleString() + " crashes", ""]}
              />
              <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.count)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
