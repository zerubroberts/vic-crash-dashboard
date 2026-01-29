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
import { RegionStat } from "@/types/crash";

interface RegionChartProps {
  data: RegionStat[];
}

const REGION_COLORS: Record<string, string> = {
  "INNER METRO": "hsl(220, 70%, 50%)",
  "OUTER METRO": "hsl(200, 60%, 50%)",
  "EASTERN": "hsl(160, 50%, 45%)",
  "WESTERN": "hsl(280, 50%, 50%)",
  "HUME": "hsl(30, 60%, 50%)",
  "GIPPSLAND": "hsl(45, 60%, 50%)",
  "BARWON SOUTH WEST": "hsl(340, 50%, 50%)",
  "LODDON MALLEE": "hsl(0, 50%, 50%)",
};

export function RegionChart({ data }: RegionChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    fatalRate: ((d.fatal / d.total) * 100).toFixed(1),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="headline">Crashes by Region</CardTitle>
        <CardDescription>
          Inner Metro has most crashes, but rural areas have higher fatality rates
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <YAxis
                type="category"
                dataKey="region"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={95}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value, name) => {
                  const v = Number(value);
                  if (name === "fatal") return [`${v} fatal (${((v / (data.find(d => d.fatal === v)?.total || 1)) * 100).toFixed(1)}%)`, "Fatal crashes"];
                  return [v.toLocaleString(), "Total crashes"];
                }}
              />
              <Bar dataKey="total" stackId="a" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={REGION_COLORS[entry.region] || `hsl(${index * 45}, 50%, 50%)`}
                    opacity={0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
