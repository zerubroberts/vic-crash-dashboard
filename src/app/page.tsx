'use client';

import { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { StatsCard } from '@/components/stats-card';
import { KeyInsights } from '@/components/key-insights';
import { CrashMap } from '@/components/crash-map';
import { DangerousRoadsTable } from '@/components/dangerous-roads-table';
import {
  TimeSeriesChart,
  HourChart,
  DayChart,
  SeverityChart,
  LightConditionsChart,
  SpeedZoneChart,
  VehicleTypesChart,
  DemographicsChart,
  RegionChart,
} from '@/components/charts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { DashboardData, Insights } from '@/lib/types';
import { 
  AlertTriangle, 
  Skull, 
  TrendingDown, 
  Users, 
  Calendar,
  MapPin 
} from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dashboardRes, insightsRes] = await Promise.all([
          fetch('/data/dashboard-data.json'),
          fetch('/data/insights.json'),
        ]);
        
        if (!dashboardRes.ok || !insightsRes.ok) {
          throw new Error('Failed to load data');
        }
        
        const dashboardData = await dashboardRes.json();
        const insightsData = await insightsRes.json();
        
        setData(dashboardData);
        setInsights(insightsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Loading crash data...</p>
        </div>
      </div>
    );
  }

  if (error || !data || !insights) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8 bg-red-50 dark:bg-red-950/30 rounded-xl">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 dark:text-red-400">{error || 'Failed to load data'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Victorian Road Crash Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {data.summary.dateRange.min} to {data.summary.dateRange.max} • {data.summary.totalCrashes.toLocaleString()} crashes analyzed
              </p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Summary Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
          <StatsCard
            title="Total Crashes"
            value={data.summary.totalCrashes}
            icon={<AlertTriangle className="h-4 w-4" />}
            description="Recorded incidents"
          />
          <StatsCard
            title="Fatalities"
            value={data.summary.totalFatalities}
            variant="danger"
            icon={<Skull className="h-4 w-4" />}
            description={`${insights.fatalityRate}% fatality rate`}
          />
          <StatsCard
            title="Serious Injuries"
            value={data.summary.totalSeriousInjuries}
            variant="warning"
            icon={<TrendingDown className="h-4 w-4" />}
            description="Requiring hospitalization"
          />
          <StatsCard
            title="Persons Involved"
            value={data.summary.totalPersonsInvolved}
            icon={<Users className="h-4 w-4" />}
            description="Total affected"
          />
          <StatsCard
            title="Years Covered"
            value={data.yearData.length}
            icon={<Calendar className="h-4 w-4" />}
            description={`${data.summary.dateRange.min.split('-')[0]} - ${data.summary.dateRange.max.split('-')[0]}`}
          />
          <StatsCard
            title="Locations"
            value={data.lgaData.length}
            icon={<MapPin className="h-4 w-4" />}
            description="Local government areas"
          />
        </section>

        {/* Key Insights */}
        <section className="mb-8">
          <KeyInsights data={data} insights={insights} />
        </section>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="time">Time Analysis</TabsTrigger>
            <TabsTrigger value="location">Location</TabsTrigger>
            <TabsTrigger value="factors">Risk Factors</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <TimeSeriesChart data={data.yearData} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SeverityChart data={data.severityData} />
              <VehicleTypesChart data={data.vehicleTypes} />
              <DemographicsChart data={data.demographics} />
            </div>
            
            <DangerousRoadsTable data={data.topRoads} />
          </TabsContent>

          {/* Time Analysis Tab */}
          <TabsContent value="time" className="space-y-6">
            <TimeSeriesChart data={data.yearData} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <HourChart data={data.hourData} />
              <DayChart data={data.dayData} />
            </div>

            <div className="p-6 bg-muted/50 rounded-xl">
              <h3 className="text-lg font-semibold mb-4">Temporal Patterns</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="p-4 bg-background rounded-lg">
                  <p className="text-muted-foreground mb-2">🌅 Morning Rush (7-9 AM)</p>
                  <p className="text-lg font-bold">
                    {data.hourData.filter(h => ['07:00', '08:00', '09:00'].includes(h.hour))
                      .reduce((sum, h) => sum + h.crashes, 0).toLocaleString()} crashes
                  </p>
                </div>
                <div className="p-4 bg-background rounded-lg">
                  <p className="text-muted-foreground mb-2">🌆 Evening Rush (3-6 PM)</p>
                  <p className="text-lg font-bold">
                    {data.hourData.filter(h => ['15:00', '16:00', '17:00', '18:00'].includes(h.hour))
                      .reduce((sum, h) => sum + h.crashes, 0).toLocaleString()} crashes
                  </p>
                </div>
                <div className="p-4 bg-background rounded-lg">
                  <p className="text-muted-foreground mb-2">🌙 Late Night (11 PM-4 AM)</p>
                  <p className="text-lg font-bold">
                    {data.hourData.filter(h => ['23:00', '00:00', '01:00', '02:00', '03:00', '04:00'].includes(h.hour))
                      .reduce((sum, h) => sum + h.crashes, 0).toLocaleString()} crashes
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Location Tab */}
          <TabsContent value="location" className="space-y-6">
            <CrashMap hotspots={data.hotspots} lgaData={data.lgaData} />
            <RegionChart data={data.regionData} />
            <DangerousRoadsTable data={data.topRoads} />
          </TabsContent>

          {/* Risk Factors Tab */}
          <TabsContent value="factors" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <LightConditionsChart data={data.lightData} />
              <SpeedZoneChart data={data.speedData} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <VehicleTypesChart data={data.vehicleTypes} />
              <DemographicsChart data={data.demographics} />
            </div>

            {/* Road Geometry Analysis */}
            <div className="p-6 bg-muted/50 rounded-xl">
              <h3 className="text-lg font-semibold mb-4">Road Geometry Analysis</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {data.geometryData.slice(0, 8).map((item) => (
                  <div key={item.geometry} className="p-3 bg-background rounded-lg text-center">
                    <p className="text-xs text-muted-foreground truncate">{item.geometry}</p>
                    <p className="text-lg font-bold">{item.count.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">
                      {((item.count / data.summary.totalCrashes) * 100).toFixed(1)}%
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Urban vs Rural */}
            <div className="p-6 bg-muted/50 rounded-xl">
              <h3 className="text-lg font-semibold mb-4">Urban vs Rural Distribution</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {data.urbanData.slice(0, 6).map((item) => {
                  const percentage = ((item.count / data.summary.totalCrashes) * 100).toFixed(1);
                  return (
                    <div key={item.type} className="p-4 bg-background rounded-lg">
                      <p className="text-sm text-muted-foreground">{item.type.replace('_', ' ')}</p>
                      <p className="text-2xl font-bold">{percentage}%</p>
                      <p className="text-xs text-muted-foreground">{item.count.toLocaleString()} crashes</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-border">
          <div className="text-center text-sm text-muted-foreground">
            <p>
              Data source: Victorian Road Crash Statistics • 
              Analysis period: {data.summary.dateRange.min} to {data.summary.dateRange.max}
            </p>
            <p className="mt-2">
              Built with Next.js, Tailwind CSS, shadcn/ui, Recharts, and Leaflet
            </p>
            <p className="mt-2 text-xs">
              🚗 Drive safely, Victoria 💙
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
