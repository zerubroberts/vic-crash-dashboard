"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HeatmapCell, MapPoint } from "@/types/crash";

// Dynamic import for Leaflet (SSR issues)
const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);
const CircleMarker = dynamic(
  () => import("react-leaflet").then((mod) => mod.CircleMarker),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then((mod) => mod.Popup),
  { ssr: false }
);

interface CrashMapProps {
  heatmapData: HeatmapCell[];
  mapData: MapPoint[];
}

type ViewMode = "heatmap" | "fatal" | "recent";

export function CrashMap({ heatmapData, mapData }: CrashMapProps) {
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("heatmap");

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredPoints = useMemo(() => {
    if (viewMode === "heatmap") return [];
    if (viewMode === "fatal") {
      return mapData.filter((p) => p.fatalities > 0).slice(0, 5000);
    }
    return mapData.filter((p) => p.year >= 2023).slice(0, 8000);
  }, [mapData, viewMode]);

  const getSeverityColor = (point: MapPoint) => {
    if (point.fatalities > 0) return "#dc2626";
    if (point.seriousInjuries > 0) return "#f97316";
    return "#3b82f6";
  };

  const getHeatmapColor = (count: number, maxCount: number) => {
    const intensity = Math.min(count / (maxCount * 0.3), 1);
    if (intensity > 0.8) return "rgba(220, 38, 38, 0.7)";
    if (intensity > 0.5) return "rgba(249, 115, 22, 0.6)";
    if (intensity > 0.3) return "rgba(234, 179, 8, 0.5)";
    return "rgba(59, 130, 246, 0.4)";
  };

  const maxCount = useMemo(
    () => Math.max(...heatmapData.map((h) => h.count)),
    [heatmapData]
  );

  if (!mounted) {
    return (
      <Card className="col-span-2 lg:col-span-3">
        <CardHeader>
          <CardTitle className="headline">Crash Heatmap</CardTitle>
          <CardDescription>Loading map...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[500px] rounded-lg bg-muted animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-2 lg:col-span-3">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="headline">Crash Locations</CardTitle>
            <CardDescription>
              {viewMode === "heatmap" && `${heatmapData.length.toLocaleString()} grid cells showing crash density`}
              {viewMode === "fatal" && `${filteredPoints.length.toLocaleString()} fatal crashes`}
              {viewMode === "recent" && `${filteredPoints.length.toLocaleString()} crashes from 2023-2024`}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === "heatmap" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("heatmap")}
            >
              Heatmap
            </Button>
            <Button
              variant={viewMode === "fatal" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("fatal")}
            >
              Fatal
            </Button>
            <Button
              variant={viewMode === "recent" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("recent")}
            >
              Recent
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[500px] rounded-lg overflow-hidden border">
          <MapContainer
            center={[-37.8136, 144.9631]}
            zoom={10}
            scrollWheelZoom={true}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {viewMode === "heatmap" &&
              heatmapData.map((cell, i) => (
                <CircleMarker
                  key={`heat-${i}`}
                  center={[cell.lat, cell.lng]}
                  radius={Math.sqrt(cell.count) * 0.8}
                  pathOptions={{
                    fillColor: getHeatmapColor(cell.count, maxCount),
                    fillOpacity: 0.7,
                    stroke: false,
                  }}
                >
                  <Popup>
                    <div className="text-sm">
                      <div className="font-semibold">{cell.count} crashes</div>
                      {cell.fatal > 0 && (
                        <div className="text-red-600">{cell.fatal} fatal</div>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              ))}

            {viewMode !== "heatmap" &&
              filteredPoints.map((point, i) => (
                <CircleMarker
                  key={`point-${i}`}
                  center={[point.lat, point.lng]}
                  radius={point.fatalities > 0 ? 5 : 3}
                  pathOptions={{
                    fillColor: getSeverityColor(point),
                    fillOpacity: 0.7,
                    color: getSeverityColor(point),
                    weight: 1,
                  }}
                >
                  <Popup>
                    <div className="text-sm space-y-1">
                      <div className="font-semibold">{point.type}</div>
                      <div className="text-muted-foreground">{point.lga}</div>
                      <div className="text-muted-foreground">{point.year}</div>
                      {point.fatalities > 0 && (
                        <Badge variant="destructive">{point.fatalities} fatality</Badge>
                      )}
                      {point.seriousInjuries > 0 && (
                        <Badge variant="outline">{point.seriousInjuries} serious</Badge>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
          </MapContainer>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>Fatal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Serious injury</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span>Other injury</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
