"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TypeStat } from "@/types/crash";

interface TypeChartProps {
  data: TypeStat[];
}

export function TypeChart({ data }: TypeChartProps) {
  const chartData = data.slice(0, 10).map((d) => ({
    ...d,
    type: d.type.length > 25 ? d.type.slice(0, 22) + "..." : d.type,
    fullType: d.type,
  }));

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="headline">Crash Types</CardTitle>
        <CardDescription>
          Most common accident types
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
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
                dataKey="type"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={110}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value) => [Number(value).toLocaleString() + " crashes", ""]}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullType || ""}
              />
              <Bar
                dataKey="count"
                fill="hsl(220, 60%, 50%)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
