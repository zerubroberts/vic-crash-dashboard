'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { VehicleTypes } from '@/lib/types';

interface VehicleTypesChartProps {
  data: VehicleTypes;
}

const VEHICLE_INFO = [
  { key: 'passengerVehicle', label: 'Passenger Vehicles', icon: '🚗', color: '#3b82f6' },
  { key: 'motorcyclist', label: 'Motorcyclists', icon: '🏍️', color: '#ef4444' },
  { key: 'heavyVehicle', label: 'Heavy Vehicles', icon: '🚛', color: '#f59e0b' },
  { key: 'pedestrian', label: 'Pedestrians', icon: '🚶', color: '#8b5cf6' },
  { key: 'cyclist', label: 'Cyclists', icon: '🚴', color: '#22c55e' },
] as const;

export function VehicleTypesChart({ data }: VehicleTypesChartProps) {
  const maxValue = Math.max(...Object.values(data));
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Vehicle & Road User Types</CardTitle>
        <CardDescription>
          Crashes involving different road users
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {VEHICLE_INFO.map(({ key, label, icon, color }) => {
          const value = data[key as keyof VehicleTypes];
          const percentage = (value / maxValue) * 100;
          
          return (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{icon}</span>
                  <span className="text-muted-foreground">{label}</span>
                </div>
                <span className="font-semibold tabular-nums">
                  {value.toLocaleString()}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${percentage}%`, 
                    backgroundColor: color 
                  }}
                />
              </div>
            </div>
          );
        })}
        
        <div className="mt-6 p-3 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div className="text-xs">
              <p className="font-medium text-red-700 dark:text-red-400">Vulnerable Road Users</p>
              <p className="text-muted-foreground mt-1">
                Pedestrians, cyclists and motorcyclists represent 
                {' '}<span className="font-semibold text-foreground">
                  {((data.pedestrian + data.cyclist + data.motorcyclist) / Object.values(data).reduce((a, b) => a + b, 0) * 100).toFixed(1)}%
                </span>{' '}
                of all crash involvements but face disproportionate injury risk.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
