'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Hotspot, LGAData } from '@/lib/types';

interface CrashMapProps {
  hotspots: Hotspot[];
  lgaData: LGAData[];
}

export function CrashMap({ hotspots, lgaData }: CrashMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [selectedSeverity, setSelectedSeverity] = useState<'all' | 'Fatal' | 'Serious'>('all');

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || !mapRef.current || mapInstance) return;

    const initMap = async () => {
      const L = (await import('leaflet')).default;

      // Victoria center coordinates
      const victoriaCenter: [number, number] = [-37.4713, 144.7852];
      
      const map = L.map(mapRef.current!, {
        center: victoriaCenter,
        zoom: 7,
        scrollWheelZoom: true,
      });

      // Dark mode aware tile layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        maxZoom: 19,
      }).addTo(map);

      setMapInstance(map);

      return () => {
        map.remove();
      };
    };

    initMap();
  }, [isClient, mapInstance]);

  useEffect(() => {
    if (!mapInstance || !isClient) return;

    const updateMarkers = async () => {
      const L = (await import('leaflet')).default;
      
      // Clear existing layers
      mapInstance.eachLayer((layer: any) => {
        if (layer instanceof L.CircleMarker || layer instanceof L.Marker) {
          mapInstance.removeLayer(layer);
        }
      });

      // Filter hotspots
      const filteredHotspots = selectedSeverity === 'all' 
        ? hotspots 
        : hotspots.filter(h => h.severity === selectedSeverity);

      // Add markers
      filteredHotspots.forEach((hotspot) => {
        const color = hotspot.severity === 'Fatal' ? '#ef4444' : '#f59e0b';
        const radius = hotspot.severity === 'Fatal' ? 6 : 4;

        L.circleMarker([hotspot.lat, hotspot.lng], {
          radius: showHeatmap ? radius : radius + 1,
          fillColor: color,
          color: color,
          weight: 1,
          opacity: showHeatmap ? 0.6 : 0.9,
          fillOpacity: showHeatmap ? 0.4 : 0.7,
        })
          .bindPopup(`
            <div class="text-sm">
              <p class="font-bold ${hotspot.severity === 'Fatal' ? 'text-red-600' : 'text-amber-600'}">
                ${hotspot.severity} Crash
              </p>
              <p class="text-gray-600">${hotspot.date}</p>
              <p class="text-gray-500">${hotspot.road || 'Unknown road'}</p>
              <p class="text-gray-500">${hotspot.type}</p>
            </div>
          `)
          .addTo(mapInstance);
      });

      // Add LGA markers as larger circles for context
      lgaData.slice(0, 20).forEach((lga) => {
        if (lga.lat && lga.lng) {
          const size = Math.sqrt(lga.crashes) * 0.5;
          L.circleMarker([lga.lat, lga.lng], {
            radius: Math.min(size, 30),
            fillColor: '#3b82f6',
            color: '#1d4ed8',
            weight: 2,
            opacity: 0.3,
            fillOpacity: 0.15,
          })
            .bindPopup(`
              <div class="text-sm">
                <p class="font-bold">${lga.lga}</p>
                <p class="text-gray-600">${lga.crashes.toLocaleString()} crashes</p>
                <p class="text-red-600">${lga.fatalities} fatalities</p>
                <p class="text-amber-600">${lga.serious.toLocaleString()} serious injuries</p>
              </div>
            `)
            .addTo(mapInstance);
        }
      });
    };

    updateMarkers();
  }, [mapInstance, isClient, hotspots, lgaData, showHeatmap, selectedSeverity]);

  const fatalCount = hotspots.filter(h => h.severity === 'Fatal').length;
  const seriousCount = hotspots.filter(h => h.severity === 'Serious').length;

  return (
    <Card className="col-span-full">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-xl">Crash Hotspot Map</CardTitle>
            <CardDescription>
              {hotspots.length.toLocaleString()} fatal and serious injury locations across Victoria
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSeverity('all')}
              className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                selectedSeverity === 'all'
                  ? 'bg-foreground text-background border-foreground'
                  : 'border-border hover:bg-muted'
              }`}
            >
              All ({hotspots.length.toLocaleString()})
            </button>
            <button
              onClick={() => setSelectedSeverity('Fatal')}
              className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                selectedSeverity === 'Fatal'
                  ? 'bg-red-500 text-white border-red-500'
                  : 'border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950'
              }`}
            >
              Fatal ({fatalCount.toLocaleString()})
            </button>
            <button
              onClick={() => setSelectedSeverity('Serious')}
              className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                selectedSeverity === 'Serious'
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'border-amber-300 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950'
              }`}
            >
              Serious ({seriousCount.toLocaleString()})
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div 
          ref={mapRef} 
          className="h-[500px] rounded-lg overflow-hidden border border-border"
          style={{ background: '#f8fafc' }}
        >
          {!isClient && (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              Loading map...
            </div>
          )}
        </div>
        
        <div className="mt-4 flex flex-wrap items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500/70" />
            <span className="text-muted-foreground">Fatal crash location</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-amber-500/70" />
            <span className="text-muted-foreground">Serious injury location</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-blue-500/20 border-2 border-blue-600/30" />
            <span className="text-muted-foreground">LGA (size = crash volume)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
