'use client';

import { formatNumber } from '@/lib/data-processor';

interface StatsCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
  color?: 'default' | 'red' | 'orange' | 'yellow' | 'green' | 'blue';
}

const colorClasses = {
  default: 'from-zinc-100 to-zinc-50 dark:from-zinc-800 dark:to-zinc-900 border-zinc-200 dark:border-zinc-700',
  red: 'from-red-50 to-red-100/50 dark:from-red-950/50 dark:to-red-900/30 border-red-200 dark:border-red-800/50',
  orange: 'from-orange-50 to-orange-100/50 dark:from-orange-950/50 dark:to-orange-900/30 border-orange-200 dark:border-orange-800/50',
  yellow: 'from-yellow-50 to-yellow-100/50 dark:from-yellow-950/50 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800/50',
  green: 'from-green-50 to-green-100/50 dark:from-green-950/50 dark:to-green-900/30 border-green-200 dark:border-green-800/50',
  blue: 'from-blue-50 to-blue-100/50 dark:from-blue-950/50 dark:to-blue-900/30 border-blue-200 dark:border-blue-800/50',
};

const textColorClasses = {
  default: 'text-zinc-900 dark:text-zinc-100',
  red: 'text-red-700 dark:text-red-300',
  orange: 'text-orange-700 dark:text-orange-300',
  yellow: 'text-yellow-700 dark:text-yellow-300',
  green: 'text-green-700 dark:text-green-300',
  blue: 'text-blue-700 dark:text-blue-300',
};

export function StatsCard({ title, value, subtitle, icon, trend, color = 'default' }: StatsCardProps) {
  const formattedValue = typeof value === 'number' ? formatNumber(value) : value;

  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 transition-all hover:shadow-lg ${colorClasses[color]}`}>
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
            {title}
          </p>
          <p className={`text-4xl font-bold tabular-nums tracking-tight ${textColorClasses[color]}`}>
            {formattedValue}
          </p>
          {subtitle && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {subtitle}
            </p>
          )}
          {trend && (
            <div className={`flex items-center gap-1 text-sm font-medium ${
              trend.positive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              <span>{trend.positive ? '↓' : '↑'}</span>
              <span>{trend.value}%</span>
              <span className="text-zinc-500 dark:text-zinc-400 font-normal">{trend.label}</span>
            </div>
          )}
        </div>
        {icon && (
          <div className="text-zinc-400 dark:text-zinc-500">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
