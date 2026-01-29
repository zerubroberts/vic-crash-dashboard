'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { formatNumber } from '@/lib/data-processor';

interface Hotspot {
  lat: number;
  lng: number;
  count: number;
  severity: number;
}

interface CrashMapProps {
  hotspots: Hotspot[];
  title?: string;
  height?: string;
}

// Dynamic import for Leaflet (client-side only)
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const CircleMarker = dynamic(
  () => import('react-leaflet').then((mod) => mod.CircleMarker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

// Victoria center coordinates
const MELBOURNE_CENTER: [number, number] = [-37.8136, 144.9631];
const DEFAULT_ZOOM = 7;

export function CrashMap({ hotspots, title, height = '500px' }: CrashMapProps) {
  const [mounted, setMounted] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'fatal' | 'serious'>('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredHotspots = useMemo(() => {
    let filtered = hotspots;
    
    if (filterSeverity === 'fatal') {
      filtered = hotspots.filter((h) => h.severity >= 10);
    } else if (filterSeverity === 'serious') {
      filtered = hotspots.filter((h) => h.severity >= 3);
    }

    // Limit to top 500 for performance
    return filtered.slice(0, 500);
  }, [hotspots, filterSeverity]);

  const getRadius = (count: number): number => {
    const base = Math.sqrt(count) * 2;
    return Math.min(Math.max(base, 4), 25);
  };

  const getColor = (severity: number): string => {
    // Higher severity = more red
    const normalizedSeverity = Math.min(severity / 50, 1);
    if (normalizedSeverity > 0.6) return '#dc2626'; // Red
    if (normalizedSeverity > 0.3) return '#f97316'; // Orange
    return '#eab308'; // Yellow
  };

  const getOpacity = (count: number): number => {
    return Math.min(0.4 + (count / 100) * 0.3, 0.8);
  };

  if (!mounted) {
    return (
      <div className="w-full">
        {title && (
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
            {title}
          </h3>
        )}
        <div
          className="bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center"
          style={{ height }}
        >
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Loading map...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {title}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Filter:</span>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value as 'all' | 'fatal' | 'serious')}
              className="text-sm rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-1.5 text-zinc-900 dark:text-zinc-100"
            >
              <option value="all">All Crashes</option>
              <option value="serious">Serious+ Injuries</option>
              <option value="fatal">Fatal Only</option>
            </select>
          </div>
        </div>
      )}
      <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700" style={{ height }}>
        <MapContainer
          center={MELBOURNE_CENTER}
          zoom={DEFAULT_ZOOM}
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          {filteredHotspots.map((hotspot, index) => (
            <CircleMarker
              key={`${hotspot.lat}-${hotspot.lng}-${index}`}
              center={[hotspot.lat, hotspot.lng]}
              radius={getRadius(hotspot.count)}
              pathOptions={{
                color: getColor(hotspot.severity),
                fillColor: getColor(hotspot.severity),
                fillOpacity: getOpacity(hotspot.count),
                weight: 1,
              }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-semibold">{formatNumber(hotspot.count)} crashes</p>
                  <p className="text-zinc-600">Severity score: {hotspot.severity}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      {/* Map legend */}
      <div className="flex items-center justify-between mt-3 text-sm text-zinc-600 dark:text-zinc-400">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <span>Low severity</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-orange-500/80" />
            <span>Medium</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-600/80" />
            <span>High severity</span>
          </div>
        </div>
        <span>{formatNumber(filteredHotspots.length)} hotspots shown</span>
      </div>
    </div>
  );
}
