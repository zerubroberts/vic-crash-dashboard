"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Car, Skull, TrendingDown, Clock, MapPin } from "lucide-react";
import { CrashStats, HeatmapCell, MapPoint } from "@/types/crash";
import { StatCard } from "@/components/dashboard/stat-card";
import { YearChart } from "@/components/dashboard/year-chart";
import { HourChart } from "@/components/dashboard/hour-chart";
import { DayChart } from "@/components/dashboard/day-chart";
import { SeverityChart } from "@/components/dashboard/severity-chart";
import { TypeChart } from "@/components/dashboard/type-chart";
import { LightChart } from "@/components/dashboard/light-chart";
import { SpeedZoneChart } from "@/components/dashboard/speed-zone-chart";
import { RegionChart } from "@/components/dashboard/region-chart";
import { LgaTable } from "@/components/dashboard/lga-table";
import { CrashMap } from "@/components/dashboard/crash-map";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [stats, setStats] = useState<CrashStats | null>(null);
  const [heatmapData, setHeatmapData] = useState<HeatmapCell[]>([]);
  const [mapData, setMapData] = useState<MapPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/data/stats.json").then((r) => r.json()),
      fetch("/data/heatmap.json").then((r) => r.json()),
      fetch("/data/map-data.json").then((r) => r.json()),
    ])
      .then(([statsData, heatmap, map]) => {
        setStats(statsData);
        setHeatmapData(heatmap);
        setMapData(map);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load data:", err);
        setLoading(false);
      });
  }, []);

  if (loading || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading crash data...</p>
        </div>
      </div>
    );
  }

  // Calculate insights
  const latestYear = stats.byYear[stats.byYear.length - 1];
  const prevYear = stats.byYear[stats.byYear.length - 2];
  const yearChange = prevYear
    ? ((latestYear.total - prevYear.total) / prevYear.total) * 100
    : 0;
  
  const fatalChange = prevYear
    ? ((latestYear.fatal - prevYear.fatal) / prevYear.fatal) * 100
    : 0;

  const peakHour = stats.byHour.reduce((max, h) =>
    h.count > max.count ? h : max
  );
  
  const avgPerYear = Math.round(
    stats.byYear.reduce((sum, y) => sum + y.total, 0) / stats.byYear.length
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-amber-500" />
            <div>
              <h1 className="text-lg font-bold tracking-tight headline">
                Victorian Road Crash Dashboard
              </h1>
              <p className="text-xs text-muted-foreground">
                {stats.dateRange.start} to {stats.dateRange.end}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="hidden sm:flex gap-1">
              <span className="font-mono">{stats.totalCrashes.toLocaleString()}</span>
              <span className="text-muted-foreground">crashes</span>
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container px-4 py-8 space-y-8">
        {/* Hero Stats */}
        <section className="animate-fade-in">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Crashes"
              value={stats.totalCrashes}
              subtitle={`${avgPerYear.toLocaleString()} avg per year`}
              icon={<Car className="h-5 w-5 text-muted-foreground" />}
            />
            <StatCard
              title="Fatalities"
              value={stats.totalFatalities}
              subtitle={`${(stats.totalFatalities / stats.byYear.length).toFixed(0)} avg per year`}
              icon={<Skull className="h-5 w-5 text-red-500" />}
              variant="danger"
            />
            <StatCard
              title="Serious Injuries"
              value={stats.totalSeriousInjuries}
              subtitle="Requiring hospital admission"
              icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
              variant="warning"
            />
            <StatCard
              title={`${latestYear.year} Trend`}
              value={yearChange > 0 ? `+${yearChange.toFixed(1)}%` : `${yearChange.toFixed(1)}%`}
              subtitle={`${latestYear.total.toLocaleString()} crashes this year`}
              icon={<TrendingDown className="h-5 w-5 text-muted-foreground" />}
              trend={yearChange}
            />
          </div>
        </section>

        {/* Key Insights */}
        <section className="animate-fade-in" style={{ animationDelay: "100ms" }}>
          <div className="rounded-xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 p-6 border">
            <h2 className="text-lg font-semibold mb-4 headline">Key Insights</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Peak Hour: {peakHour.hour}:00</p>
                  <p className="text-muted-foreground">
                    {peakHour.count.toLocaleString()} crashes at this hour
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-purple-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Hotspot: {stats.byLga[0]?.lga}</p>
                  <p className="text-muted-foreground">
                    {stats.byLga[0]?.total.toLocaleString()} crashes recorded
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Car className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">60 km/h most dangerous</p>
                  <p className="text-muted-foreground">
                    Urban speed zones see most crashes
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Skull className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Rural roads deadlier</p>
                  <p className="text-muted-foreground">
                    Higher fatality rate despite fewer crashes
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Map Section */}
        <section className="animate-fade-in" style={{ animationDelay: "200ms" }}>
          <CrashMap heatmapData={heatmapData} mapData={mapData} />
        </section>

        {/* Time Analysis */}
        <section className="animate-fade-in" style={{ animationDelay: "300ms" }}>
          <h2 className="text-2xl font-bold mb-6 headline">Temporal Patterns</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <YearChart data={stats.byYear} />
          </div>
        </section>

        <section className="animate-fade-in" style={{ animationDelay: "400ms" }}>
          <div className="grid gap-6 md:grid-cols-2">
            <HourChart data={stats.byHour} />
            <DayChart data={stats.byDay} />
          </div>
        </section>

        {/* Crash Analysis */}
        <section className="animate-fade-in" style={{ animationDelay: "500ms" }}>
          <h2 className="text-2xl font-bold mb-6 headline">Crash Characteristics</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <SeverityChart data={stats.bySeverity} />
            <TypeChart data={stats.byType} />
          </div>
        </section>

        {/* Conditions */}
        <section className="animate-fade-in" style={{ animationDelay: "600ms" }}>
          <h2 className="text-2xl font-bold mb-6 headline">Road & Conditions</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <LightChart data={stats.byLight} />
            <SpeedZoneChart data={stats.bySpeedZone} />
            <RegionChart data={stats.byRegion} />
          </div>
        </section>

        {/* Location Analysis */}
        <section className="animate-fade-in" style={{ animationDelay: "700ms" }}>
          <h2 className="text-2xl font-bold mb-6 headline">Location Analysis</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <LgaTable data={stats.byLga} />
            <div className="rounded-xl border p-6 space-y-4">
              <h3 className="font-semibold headline">Fatality Rate by Region</h3>
              <p className="text-sm text-muted-foreground">
                Rural regions show disproportionately high fatality rates despite lower total crash counts.
              </p>
              <div className="space-y-3">
                {stats.byRegion.slice(0, 8).map((region) => {
                  const fatalRate = ((region.fatal / region.total) * 100);
                  return (
                    <div key={region.region} className="flex items-center justify-between">
                      <span className="text-sm">{region.region}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-24 bg-muted rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              fatalRate > 2 ? 'bg-red-500' : fatalRate > 1 ? 'bg-orange-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${Math.min(fatalRate * 20, 100)}%` }}
                          />
                        </div>
                        <span className={`text-xs font-mono w-12 text-right ${
                          fatalRate > 2 ? 'text-red-500' : 'text-muted-foreground'
                        }`}>
                          {fatalRate.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t pt-8 mt-12">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>
              Data source: Victorian Government Road Crash Statistics
            </p>
            <p className="flex items-center gap-2">
              Built with
              <Badge variant="secondary" className="font-mono text-xs">
                CODEX
              </Badge>
              for the Victorian Crash Dashboard Competition
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
