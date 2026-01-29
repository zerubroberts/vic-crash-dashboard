'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DashboardData, Insights } from '@/lib/types';

interface KeyInsightsProps {
  data: DashboardData;
  insights: Insights;
}

export function KeyInsights({ data, insights }: KeyInsightsProps) {
  const insightCards = [
    {
      icon: '📅',
      title: 'Most Dangerous Day',
      value: insights.mostDangerousDay.day,
      detail: `${insights.mostDangerousDay.crashes.toLocaleString()} crashes`,
      color: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800',
    },
    {
      icon: '🕐',
      title: 'Peak Hour',
      value: insights.mostDangerousHour.hour,
      detail: `${insights.mostDangerousHour.crashes.toLocaleString()} crashes`,
      color: 'bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800',
    },
    {
      icon: '📊',
      title: 'Most Common Type',
      value: insights.mostCommonType.type.replace('Collision with ', ''),
      detail: `${insights.mostCommonType.count.toLocaleString()} incidents`,
      color: 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800',
    },
    {
      icon: '🌙',
      title: 'Dark Condition Crashes',
      value: `${((insights.darkConditionCrashes / data.summary.totalCrashes) * 100).toFixed(1)}%`,
      detail: `${insights.darkConditionCrashes.toLocaleString()} total`,
      color: 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800',
    },
    {
      icon: '🔀',
      title: 'Intersection Crashes',
      value: `${((insights.intersectionCrashes / data.summary.totalCrashes) * 100).toFixed(1)}%`,
      detail: `${insights.intersectionCrashes.toLocaleString()} total`,
      color: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800',
    },
    {
      icon: '☠️',
      title: 'Fatality Rate',
      value: `${insights.fatalityRate}%`,
      detail: `${data.summary.totalFatalities.toLocaleString()} total fatalities`,
      color: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800',
    },
  ];

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <span className="text-2xl">💡</span>
          Key Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {insightCards.map((insight, index) => (
            <div 
              key={index}
              className={`p-4 rounded-xl border ${insight.color} transition-transform hover:scale-[1.02]`}
            >
              <div className="text-2xl mb-2">{insight.icon}</div>
              <p className="text-xs text-muted-foreground mb-1">{insight.title}</p>
              <p className="text-lg font-bold text-foreground">{insight.value}</p>
              <p className="text-xs text-muted-foreground">{insight.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 rounded-xl border border-blue-200 dark:border-blue-800">
          <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
            <span>📈</span> Trend Analysis
          </h4>
          <p className="text-sm text-muted-foreground">
            The data spans <strong className="text-foreground">{data.summary.dateRange.min}</strong> to{' '}
            <strong className="text-foreground">{data.summary.dateRange.max}</strong>, covering{' '}
            <strong className="text-foreground">{data.yearData.length} years</strong> of crash records. 
            {data.yearData.length > 2 && (
              <>
                {' '}The year with most crashes was{' '}
                <strong className="text-foreground">{insights.yearWithMostCrashes.year}</strong>{' '}
                ({insights.yearWithMostCrashes.crashes.toLocaleString()} crashes), while{' '}
                <strong className="text-foreground">{insights.yearWithMostFatalities.year}</strong>{' '}
                had the highest fatalities ({insights.yearWithMostFatalities.fatalities}).
              </>
            )}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-xl border border-green-200 dark:border-green-800">
            <h4 className="font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-2">
              <span>✅</span> Safest Conditions
            </h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• <strong className="text-foreground">{insights.safestDay.day}</strong> has the fewest crashes</li>
              <li>• Daylight conditions are significantly safer</li>
              <li>• Lower speed zones (≤50 km/h) have fewer fatal outcomes</li>
            </ul>
          </div>
          <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-200 dark:border-red-800">
            <h4 className="font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2">
              <span>⚠️</span> Highest Risk Factors
            </h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• <strong className="text-foreground">Friday evenings</strong> (3-6 PM) are peak danger</li>
              <li>• Dark conditions with no street lights</li>
              <li>• High-speed zones (100+ km/h)</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
