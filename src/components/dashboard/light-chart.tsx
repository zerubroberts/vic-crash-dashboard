"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LightStat } from "@/types/crash";

interface LightChartProps {
  data: LightStat[];
}

const LIGHT_COLORS: Record<string, string> = {
  "Day": "hsl(45, 90%, 55%)",
  "Dark No street lights": "hsl(240, 30%, 25%)",
  "Dark Street lights on": "hsl(240, 40%, 40%)",
  "Dark Street lights off": "hsl(240, 25%, 30%)",
  "Dark Street lights unknown": "hsl(240, 35%, 35%)",
  "Dusk/Dawn": "hsl(30, 70%, 50%)",
  "Unknown": "hsl(0, 0%, 50%)",
};

export function LightChart({ data }: LightChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  
  // Group dark conditions
  const darkTotal = data
    .filter((d) => d.condition.startsWith("Dark"))
    .reduce((sum, d) => sum + d.count, 0);
  
  const dayTotal = data.find((d) => d.condition === "Day")?.count || 0;
  const duskTotal = data.find((d) => d.condition === "Dusk/Dawn")?.count || 0;

  const chartData = data.slice(0, 6).map((d) => ({
    name: d.condition.length > 20 ? d.condition.slice(0, 18) + "..." : d.condition,
    fullName: d.condition,
    value: d.count,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="headline">Light Conditions</CardTitle>
        <CardDescription>
          {((dayTotal / total) * 100).toFixed(0)}% occur in daylight
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={LIGHT_COLORS[entry.fullName] || `hsl(${index * 60}, 50%, 50%)`}
                    stroke="hsl(var(--background))"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value) => [
                  `${Number(value).toLocaleString()} (${((Number(value) / total) * 100).toFixed(1)}%)`,
                  "",
                ]}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ""}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded bg-yellow-500/10 p-2">
            <div className="font-semibold text-yellow-600 dark:text-yellow-400">
              {((dayTotal / total) * 100).toFixed(0)}%
            </div>
            <div className="text-muted-foreground">Day</div>
          </div>
          <div className="rounded bg-indigo-500/10 p-2">
            <div className="font-semibold text-indigo-600 dark:text-indigo-400">
              {((darkTotal / total) * 100).toFixed(0)}%
            </div>
            <div className="text-muted-foreground">Dark</div>
          </div>
          <div className="rounded bg-orange-500/10 p-2">
            <div className="font-semibold text-orange-600 dark:text-orange-400">
              {((duskTotal / total) * 100).toFixed(0)}%
            </div>
            <div className="text-muted-foreground">Dusk</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
