'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  trend?: {
    value: number;
    label: string;
  };
  icon?: React.ReactNode;
  variant?: 'default' | 'danger' | 'warning' | 'success';
  className?: string;
}

export function StatsCard({ 
  title, 
  value, 
  description, 
  trend, 
  icon,
  variant = 'default',
  className 
}: StatsCardProps) {
  const variantStyles = {
    default: 'border-border',
    danger: 'border-red-500/30 bg-red-50/50 dark:bg-red-950/20',
    warning: 'border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20',
    success: 'border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20',
  };

  const valueStyles = {
    default: 'text-foreground',
    danger: 'text-red-600 dark:text-red-400',
    warning: 'text-amber-600 dark:text-amber-400',
    success: 'text-emerald-600 dark:text-emerald-400',
  };

  return (
    <Card className={cn(variantStyles[variant], className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon && (
          <div className="text-muted-foreground">
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className={cn('text-3xl font-bold tracking-tight', valueStyles[variant])}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">
            {description}
          </p>
        )}
        {trend && (
          <div className={cn(
            'flex items-center gap-1 text-xs mt-2',
            trend.value > 0 ? 'text-red-500' : 'text-emerald-500'
          )}>
            <span>{trend.value > 0 ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
            <span className="text-muted-foreground">{trend.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
