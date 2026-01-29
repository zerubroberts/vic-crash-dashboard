"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { YearStat } from "@/types/crash";

interface YearChartProps {
  data: YearStat[];
}

export function YearChart({ data }: YearChartProps) {
  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="headline">Crash Trends Over Time</CardTitle>
        <CardDescription>
          Total crashes, fatal crashes, and serious injury crashes by year (2006-2024)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(220, 70%, 50%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(220, 70%, 50%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorFatal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(0, 70%, 50%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(0, 70%, 50%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorSerious" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(45, 70%, 50%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(45, 70%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="year"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: "hsl(var(--border))" }}
              />
              <YAxis
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => value.toLocaleString()}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
                labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                itemStyle={{ color: "hsl(var(--muted-foreground))" }}
                formatter={(value) => [Number(value).toLocaleString(), ""]}
              />
              <Legend
                wrapperStyle={{ paddingTop: "20px" }}
                formatter={(value) => (
                  <span style={{ color: "hsl(var(--foreground))" }}>{value}</span>
                )}
              />
              <Area
                type="monotone"
                dataKey="total"
                name="All Crashes"
                stroke="hsl(220, 70%, 50%)"
                strokeWidth={2}
                fill="url(#colorTotal)"
              />
              <Area
                type="monotone"
                dataKey="serious"
                name="Serious Injury"
                stroke="hsl(45, 70%, 50%)"
                strokeWidth={2}
                fill="url(#colorSerious)"
              />
              <Area
                type="monotone"
                dataKey="fatal"
                name="Fatal"
                stroke="hsl(0, 70%, 50%)"
                strokeWidth={2}
                fill="url(#colorFatal)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
