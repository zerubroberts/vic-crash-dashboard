"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: number;
  className?: string;
  variant?: "default" | "danger" | "warning" | "success";
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  className,
  variant = "default",
}: StatCardProps) {
  const variantStyles = {
    default: "border-border",
    danger: "border-red-500/30 bg-red-500/5",
    warning: "border-amber-500/30 bg-amber-500/5",
    success: "border-emerald-500/30 bg-emerald-500/5",
  };

  return (
    <Card className={cn("transition-all hover:shadow-lg", variantStyles[variant], className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight headline">
              {typeof value === "number" ? value.toLocaleString() : value}
            </p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {icon && (
            <div className="rounded-full bg-muted p-2.5">{icon}</div>
          )}
        </div>
        {trend !== undefined && (
          <div className={cn(
            "mt-3 text-xs font-medium",
            trend > 0 ? "text-red-500" : "text-emerald-500"
          )}>
            {trend > 0 ? "↑" : "↓"} {Math.abs(trend).toFixed(1)}% vs prior year
          </div>
        )}
      </CardContent>
    </Card>
  );
}
