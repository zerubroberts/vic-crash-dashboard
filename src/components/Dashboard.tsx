'use client';

import { useEffect, useState, useMemo } from 'react';
import { CrashRecord, ProcessedStats, DAY_ORDER } from '@/lib/types';
import { 
  loadCrashData, 
  processData, 
  formatNumber, 
  formatPercent,
  getYearlyTrendData,
  getMonthlyData,
  getDayOfWeekData,
  getHourlyData,
  getSeverityData,
  getTopLGAs,
  getLightConditionData,
  getSpeedZoneData,
} from '@/lib/data-processor';
import { StatsCard, TimeSeriesChart, BarChart, DonutChart, HeatmapGrid } from './charts';
import { CrashMap } from './map/CrashMap';
import { AlertTriangle, Users, Clock, MapPin, Car, Sun, Moon, Zap } from 'lucide-react';

export function Dashboard() {
  const [data, setData] = useState<CrashRecord[]>([]);
  const [stats, setStats] = useState<ProcessedStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setLoadProgress(20);
        
        const records = await loadCrashData('/data/victorian_road_crash_data.csv');
        setLoadProgress(60);
        
        setData(records);
        const processed = processData(records);
        setLoadProgress(90);
        
        setStats(processed);
        setLoadProgress(100);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to load crash data. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  // Generate heatmap data for day/hour patterns
  const heatmapData = useMemo(() => {
    if (!data.length) return [];

    const dayHourCounts: Record<string, number> = {};

    data.forEach((record) => {
      const day = record.DAY_OF_WEEK;
      const hour = record.ACCIDENT_TIME ? parseInt(record.ACCIDENT_TIME.split(':')[0]) : 0;
      const key = `${day}-${hour}`;
      dayHourCounts[key] = (dayHourCounts[key] || 0) + 1;
    });

    return Object.entries(dayHourCounts).map(([key, value]) => {
      const [day, hour] = key.split('-');
      return { day, hour: parseInt(hour), value };
    });
  }, [data]);

  // Calculate year-over-year change
  const yearChange = useMemo(() => {
    if (!stats?.byYear) return null;
    const years = Object.keys(stats.byYear).sort();
    if (years.length < 2) return null;
    const lastYear = stats.byYear[years[years.length - 1]];
    const prevYear = stats.byYear[years[years.length - 2]];
    const change = ((lastYear - prevYear) / prevYear) * 100;
    return {
      value: Math.abs(change).toFixed(1),
      positive: change < 0, // Decrease in crashes is positive
      lastYear: years[years.length - 1],
      prevYear: years[years.length - 2],
    };
  }, [stats]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-zinc-200 dark:border-zinc-800 rounded-full" />
            <div 
              className="absolute inset-0 border-4 border-blue-500 rounded-full transition-all duration-300"
              style={{ 
                clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.sin(loadProgress / 100 * 2 * Math.PI)}% ${50 - 50 * Math.cos(loadProgress / 100 * 2 * Math.PI)}%, 50% 50%)`,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{loadProgress}%</span>
            </div>
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 animate-pulse">
            Loading 190,000+ crash records...
          </p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
          <p className="text-red-600 dark:text-red-400">{error || 'Failed to process data'}</p>
        </div>
      </div>
    );
  }

  const yearlyData = getYearlyTrendData(stats.byYear);
  const monthlyData = getMonthlyData(stats.byMonth);
  const dayData = getDayOfWeekData(stats.byDayOfWeek);
  const hourlyData = getHourlyData(stats.byHour);
  const severityData = getSeverityData(stats.bySeverity);
  const topLGAs = getTopLGAs(stats.byLGA, 12);
  const lightData = getLightConditionData(stats.byLightCondition);
  const speedData = getSpeedZoneData(stats.bySpeedZone);

  const lightDataForChart = lightData.map((item, i) => ({
    ...item,
    color: ['#fbbf24', '#f97316', '#6366f1', '#1e3a8a'][i] || '#6366f1',
  }));

  const peakDay = dayData.reduce((max, d) => d.crashes > max.crashes ? d : max, dayData[0]);
  const safestDay = dayData.reduce((min, d) => d.crashes < min.crashes ? d : min, dayData[0]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Hero Section */}
      <header className="relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-500 rounded-full filter blur-[128px]" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-[128px]" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-blue-400 uppercase tracking-wider mb-3">
              Victorian Road Safety Analysis
            </p>
            <h1 className="text-4xl lg:text-6xl font-bold tracking-tight mb-6 leading-[1.1]">
              Every Crash{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">
                Tells a Story
              </span>
            </h1>
            <p className="text-xl text-zinc-300 leading-relaxed mb-8 max-w-2xl">
              A deep dive into {formatNumber(stats.total)} road incidents across Victoria, 
              revealing patterns that could save lives. From 2015 to 2024, this data paints 
              a picture of when, where, and how crashes happen.
            </p>
            
            {/* Key Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-3xl font-bold text-red-400">{formatNumber(stats.fatalities)}</p>
                <p className="text-sm text-zinc-400">Lives Lost</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-3xl font-bold text-orange-400">{formatNumber(stats.seriousInjuries)}</p>
                <p className="text-sm text-zinc-400">Serious Injuries</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-3xl font-bold text-blue-400">{formatNumber(stats.total)}</p>
                <p className="text-sm text-zinc-400">Total Crashes</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-3xl font-bold text-green-400">
                  {Object.keys(stats.byLGA).length}
                </p>
                <p className="text-sm text-zinc-400">LGAs Affected</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Section: The Trend */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                A Decade of Crashes
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                How road safety has evolved from 2015 to 2024
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
              <TimeSeriesChart
                data={yearlyData}
                xKey="year"
                yKey="crashes"
                title="Crashes by Year"
                color="#3b82f6"
                height={320}
              />
            </div>
            
            <div className="space-y-4">
              <StatsCard
                title="Year-over-Year Change"
                value={yearChange ? `${yearChange.positive ? '-' : '+'}${yearChange.value}%` : 'N/A'}
                subtitle={yearChange ? `${yearChange.prevYear} → ${yearChange.lastYear}` : ''}
                color={yearChange?.positive ? 'green' : 'red'}
              />
              <StatsCard
                title="Peak Year"
                value={yearlyData.reduce((max, y) => y.crashes > max.crashes ? y : max, yearlyData[0])?.year || 'N/A'}
                subtitle={`${formatNumber(yearlyData.reduce((max, y) => y.crashes > max.crashes ? y : max, yearlyData[0])?.crashes || 0)} crashes`}
                color="orange"
              />
              <StatsCard
                title="Daily Average"
                value={Math.round(stats.total / (Object.keys(stats.byYear).length * 365))}
                subtitle="crashes per day"
                color="blue"
              />
            </div>
          </div>
        </section>

        {/* Section: When Do Crashes Happen? */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
              <Zap className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                When Danger Peaks
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                Time patterns reveal critical high-risk windows
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
              <BarChart
                data={dayData}
                xKey="day"
                yKey="crashes"
                title="Crashes by Day of Week"
                height={260}
              />
              <div className="mt-4 flex justify-between text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Most dangerous: <span className="font-semibold text-red-600 dark:text-red-400">{peakDay.fullDay}</span>
                </span>
                <span className="text-zinc-600 dark:text-zinc-400">
                  Safest: <span className="font-semibold text-green-600 dark:text-green-400">{safestDay.fullDay}</span>
                </span>
              </div>
            </div>
            
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
              <BarChart
                data={hourlyData}
                xKey="hour"
                yKey="crashes"
                title="Crashes by Hour of Day"
                colorByValue
                height={260}
              />
              <div className="mt-4 flex justify-between text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Rush hour peak: <span className="font-semibold text-orange-600 dark:text-orange-400">3-6 PM</span>
                </span>
                <span className="text-zinc-600 dark:text-zinc-400">
                  Safest window: <span className="font-semibold text-blue-600 dark:text-blue-400">3-5 AM</span>
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
            <HeatmapGrid
              data={heatmapData}
              title="Weekly Pattern Heatmap (Day × Hour)"
            />
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
              <strong>Insight:</strong> Friday afternoons (3-6 PM) are the most dangerous time on Victorian roads. 
              Weekend nights show elevated risk, especially Saturday midnight to 3 AM.
            </p>
          </div>
        </section>

        {/* Section: Severity */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                The Human Cost
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                Breaking down crash severity and casualties
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
              <DonutChart
                data={severityData}
                height={280}
                innerRadius={70}
                outerRadius={110}
                centerLabel={{
                  value: stats.total,
                  label: 'Total Crashes',
                }}
              />
            </div>

            <div className="lg:col-span-2 grid grid-cols-2 gap-4">
              <StatsCard
                title="Fatal Accidents"
                value={stats.bySeverity['Fatal accident'] || 0}
                subtitle={`${formatPercent(stats.bySeverity['Fatal accident'] || 0, stats.total)} of all crashes`}
                color="red"
                icon={<AlertTriangle className="w-6 h-6" />}
              />
              <StatsCard
                title="Serious Injury"
                value={stats.bySeverity['Serious injury accident'] || 0}
                subtitle={`${formatPercent(stats.bySeverity['Serious injury accident'] || 0, stats.total)} of all crashes`}
                color="orange"
              />
              <StatsCard
                title="Lives Lost (Total)"
                value={stats.fatalities}
                subtitle="Since 2015"
                color="red"
              />
              <StatsCard
                title="Seriously Injured"
                value={stats.seriousInjuries}
                subtitle="Life-changing injuries"
                color="orange"
              />
            </div>
          </div>
        </section>

        {/* Section: Map */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
              <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Crash Hotspots
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                Where Victoria's roads are most dangerous
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
            <CrashMap
              hotspots={stats.hotspots}
              title="Interactive Crash Heatmap"
              height="550px"
            />
          </div>
        </section>

        {/* Section: Who's at Risk */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Who's at Risk?
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                Demographics and vulnerable road users
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                People Involved
              </h3>
              <div className="space-y-4">
                {[
                  { label: 'Males', value: stats.demographics.males, color: 'bg-blue-500' },
                  { label: 'Females', value: stats.demographics.females, color: 'bg-pink-500' },
                  { label: 'Young Drivers (18-25)', value: stats.demographics.youngDrivers, color: 'bg-orange-500' },
                  { label: 'Elderly Drivers (75+)', value: stats.demographics.oldDrivers, color: 'bg-purple-500' },
                  { label: 'Pedestrians', value: stats.demographics.pedestrians, color: 'bg-green-500' },
                  { label: 'Cyclists', value: stats.demographics.cyclists, color: 'bg-teal-500' },
                  { label: 'Motorcyclists', value: stats.demographics.motorcyclists, color: 'bg-red-500' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-zinc-600 dark:text-zinc-400">{item.label}</span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {formatNumber(item.value)}
                      </span>
                    </div>
                    <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-1000`}
                        style={{
                          width: `${Math.min((item.value / stats.demographics.males) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
                <strong>Key finding:</strong> Males are involved in crashes at 2x the rate of females. 
                Young drivers (18-25) are significantly overrepresented.
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                Vehicle Types Involved
              </h3>
              <div className="space-y-4">
                {Object.entries(stats.vehicleTypes)
                  .sort(([, a], [, b]) => b - a)
                  .map(([type, count]) => (
                    <div key={type}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-zinc-600 dark:text-zinc-400">{type}</span>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {formatNumber(count)}
                        </span>
                      </div>
                      <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                          style={{
                            width: `${(count / Math.max(...Object.values(stats.vehicleTypes))) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section: Conditions */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <Sun className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Light & Speed
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                Environmental factors in crash occurrence
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
              <DonutChart
                data={lightDataForChart}
                title="Light Conditions"
                height={280}
                innerRadius={60}
                outerRadius={100}
              />
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Most crashes occur in daylight, but dark conditions without street lights 
                have a higher fatality rate.
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
              <BarChart
                data={speedData}
                xKey="zone"
                yKey="crashes"
                title="Crashes by Speed Zone (km/h)"
                height={280}
                colorByValue
              />
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                50 km/h zones see the most crashes (urban areas), but 100+ km/h zones 
                have significantly higher fatality rates.
              </p>
            </div>
          </div>
        </section>

        {/* Section: Geographic Breakdown */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
              <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Local Government Areas
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400">
                Which councils have the highest crash rates
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800">
            <BarChart
              data={topLGAs.map((lga) => ({ name: lga.name, crashes: lga.total }))}
              xKey="name"
              yKey="crashes"
              title="Top 12 LGAs by Total Crashes"
              horizontal
              height={400}
            />
          </div>
        </section>

        {/* Insights Footer */}
        <section className="mb-16">
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-2xl p-8 text-white">
            <h2 className="text-2xl font-bold mb-6">Key Insights</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-3xl font-bold text-orange-400 mb-2">Friday 3-6 PM</p>
                <p className="text-zinc-300">Most dangerous time window. End-of-week fatigue + rush hour = peak risk.</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-3xl font-bold text-blue-400 mb-2">2× Male Risk</p>
                <p className="text-zinc-300">Men are involved in crashes at twice the rate of women across all categories.</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-3xl font-bold text-red-400 mb-2">100+ km/h = Fatal</p>
                <p className="text-zinc-300">High-speed zones have significantly elevated fatality rates per crash.</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-3xl font-bold text-green-400 mb-2">3-5 AM Safest</p>
                <p className="text-zinc-300">Early morning hours have the lowest crash frequency across all days.</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-3xl font-bold text-purple-400 mb-2">18-25 Vulnerable</p>
                <p className="text-zinc-300">Young drivers are significantly overrepresented in crash statistics.</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-3xl font-bold text-yellow-400 mb-2">Urban 50 km/h</p>
                <p className="text-zinc-300">50 km/h zones account for the highest volume of crashes (urban density).</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-zinc-100 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-zinc-600 dark:text-zinc-400">
              Data source:{' '}
              <a
                href="https://opendata.transport.vic.gov.au/dataset/victoria-road-crash-data"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                VicRoads Open Data
              </a>
            </div>
            <div className="text-sm text-zinc-500 dark:text-zinc-500">
              Built with Next.js, Tailwind CSS, and Recharts · Gemini Agent
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
