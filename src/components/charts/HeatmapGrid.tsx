'use client';

import { useMemo } from 'react';
import { formatNumber } from '@/lib/data-processor';
import { DAY_ORDER } from '@/lib/types';

interface HeatmapGridProps {
  data: Array<{ day: string; hour: number; value: number }>;
  title?: string;
}

export function HeatmapGrid({ data, title }: HeatmapGridProps) {
  const { cells, maxValue } = useMemo(() => {
    const cellMap: Record<string, number> = {};
    let max = 0;

    data.forEach(({ day, hour, value }) => {
      const key = `${day}-${hour}`;
      cellMap[key] = value;
      if (value > max) max = value;
    });

    return { cells: cellMap, maxValue: max };
  }, [data]);

  const getColor = (value: number): string => {
    if (value === 0) return 'bg-zinc-100 dark:bg-zinc-800';
    const intensity = value / maxValue;
    if (intensity < 0.2) return 'bg-blue-100 dark:bg-blue-900/40';
    if (intensity < 0.4) return 'bg-blue-200 dark:bg-blue-800/50';
    if (intensity < 0.6) return 'bg-orange-200 dark:bg-orange-800/50';
    if (intensity < 0.8) return 'bg-orange-300 dark:bg-orange-700/60';
    return 'bg-red-400 dark:bg-red-600/70';
  };

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const days = DAY_ORDER;

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
          {title}
        </h3>
      )}
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Hour labels */}
          <div className="flex mb-1">
            <div className="w-12 flex-shrink-0" />
            {hours.map((hour) => (
              <div
                key={hour}
                className="flex-1 text-center text-xs text-zinc-500 dark:text-zinc-400"
              >
                {hour % 3 === 0 ? `${hour}` : ''}
              </div>
            ))}
          </div>

          {/* Grid rows */}
          {days.map((day) => (
            <div key={day} className="flex mb-1">
              <div className="w-12 flex-shrink-0 text-xs text-zinc-600 dark:text-zinc-400 flex items-center">
                {day.slice(0, 3)}
              </div>
              {hours.map((hour) => {
                const key = `${day}-${hour}`;
                const value = cells[key] || 0;
                return (
                  <div
                    key={hour}
                    className={`flex-1 h-6 mx-[1px] rounded-sm cursor-pointer transition-transform hover:scale-110 hover:z-10 ${getColor(value)}`}
                    title={`${day} ${hour}:00 - ${formatNumber(value)} crashes`}
                  />
                );
              })}
            </div>
          ))}

          {/* Legend */}
          <div className="flex items-center justify-end mt-4 gap-2">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Low</span>
            <div className="flex gap-1">
              <div className="w-4 h-4 rounded-sm bg-blue-100 dark:bg-blue-900/40" />
              <div className="w-4 h-4 rounded-sm bg-blue-200 dark:bg-blue-800/50" />
              <div className="w-4 h-4 rounded-sm bg-orange-200 dark:bg-orange-800/50" />
              <div className="w-4 h-4 rounded-sm bg-orange-300 dark:bg-orange-700/60" />
              <div className="w-4 h-4 rounded-sm bg-red-400 dark:bg-red-600/70" />
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">High</span>
          </div>
        </div>
      </div>
    </div>
  );
}
