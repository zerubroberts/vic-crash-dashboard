import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

interface CrashRecord {
  ACCIDENT_NO: string;
  ACCIDENT_DATE: string;
  ACCIDENT_TIME: string;
  ACCIDENT_TYPE: string;
  DAY_OF_WEEK: string;
  LIGHT_CONDITION: string;
  ROAD_GEOMETRY: string;
  SEVERITY: string;
  SPEED_ZONE: string;
  ROAD_NAME: string;
  LGA_NAME: string;
  DTP_REGION: string;
  LATITUDE: string;
  LONGITUDE: string;
  TOTAL_PERSONS: string;
  FATALITY: string;
  SERIOUSINJURY: string;
  OTHERINJURY: string;
  MALES: string;
  FEMALES: string;
  BICYCLIST: string;
  PEDESTRIAN: string;
  MOTORCYCLIST: string;
  DRIVER: string;
  PASSENGER: string;
  OLD_DRIVER_75_AND_OVER: string;
  YOUNG_DRIVER_18_25: string;
  NO_OF_VEHICLES: string;
  HEAVYVEHICLE: string;
  PASSENGERVEHICLE: string;
  MOTORCYCLE: string;
  DEG_URBAN_NAME: string;
  DIVIDED: string;
  STAT_DIV_NAME: string;
}

interface ProcessedCrash {
  id: string;
  date: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  dayOfWeek: string;
  type: string;
  severity: string;
  speedZone: string;
  lightCondition: string;
  roadGeometry: string;
  lat: number;
  lng: number;
  lga: string;
  region: string;
  fatalities: number;
  seriousInjuries: number;
  otherInjuries: number;
  totalPersons: number;
  males: number;
  females: number;
  bicyclists: number;
  pedestrians: number;
  motorcyclists: number;
  drivers: number;
  passengers: number;
  oldDrivers: number;
  youngDrivers: number;
  vehicles: number;
  heavyVehicles: number;
  passengerVehicles: number;
  motorcycles: number;
  urbanArea: string;
  divided: string;
  statDiv: string;
}

const inputPath = path.join(__dirname, '../data/victorian_road_crash_data.csv');
const outputPath = path.join(__dirname, '../public/data/crashes.json');

console.log('Reading CSV file...');
const csvContent = fs.readFileSync(inputPath, 'utf-8');

console.log('Parsing CSV...');
const { data } = Papa.parse<CrashRecord>(csvContent, {
  header: true,
  skipEmptyLines: true,
});

console.log(`Parsed ${data.length} records`);

// Process and clean data
const processed: ProcessedCrash[] = [];
const yearStats: Record<number, { total: number; fatal: number; serious: number }> = {};
const monthStats: Record<string, number> = {};
const hourStats: Record<number, number> = {};
const dayStats: Record<string, number> = {};
const severityStats: Record<string, number> = {};
const typeStats: Record<string, number> = {};
const lightStats: Record<string, number> = {};
const speedZoneStats: Record<string, number> = {};
const regionStats: Record<string, { total: number; fatal: number }> = {};
const lgaStats: Record<string, { total: number; fatal: number; lat: number; lng: number }> = {};

for (const row of data) {
  const lat = parseFloat(row.LATITUDE);
  const lng = parseFloat(row.LONGITUDE);
  
  // Skip invalid coordinates
  if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) continue;
  if (lat < -40 || lat > -34 || lng < 140 || lng > 150) continue;
  
  const [year, month, day] = row.ACCIDENT_DATE.split('-').map(Number);
  const timeParts = row.ACCIDENT_TIME?.split(':') || ['12', '00'];
  const hour = parseInt(timeParts[0]) || 12;
  
  const fatalities = parseInt(row.FATALITY) || 0;
  const seriousInjuries = parseInt(row.SERIOUSINJURY) || 0;
  const otherInjuries = parseInt(row.OTHERINJURY) || 0;
  
  const crash: ProcessedCrash = {
    id: row.ACCIDENT_NO,
    date: row.ACCIDENT_DATE,
    year,
    month,
    day,
    hour,
    dayOfWeek: row.DAY_OF_WEEK,
    type: row.ACCIDENT_TYPE,
    severity: row.SEVERITY,
    speedZone: row.SPEED_ZONE,
    lightCondition: row.LIGHT_CONDITION,
    roadGeometry: row.ROAD_GEOMETRY,
    lat,
    lng,
    lga: row.LGA_NAME,
    region: row.DTP_REGION,
    fatalities,
    seriousInjuries,
    otherInjuries,
    totalPersons: parseInt(row.TOTAL_PERSONS) || 0,
    males: parseInt(row.MALES) || 0,
    females: parseInt(row.FEMALES) || 0,
    bicyclists: parseInt(row.BICYCLIST) || 0,
    pedestrians: parseInt(row.PEDESTRIAN) || 0,
    motorcyclists: parseInt(row.MOTORCYCLIST) || 0,
    drivers: parseInt(row.DRIVER) || 0,
    passengers: parseInt(row.PASSENGER) || 0,
    oldDrivers: parseInt(row.OLD_DRIVER_75_AND_OVER) || 0,
    youngDrivers: parseInt(row.YOUNG_DRIVER_18_25) || 0,
    vehicles: parseInt(row.NO_OF_VEHICLES) || 0,
    heavyVehicles: parseInt(row.HEAVYVEHICLE) || 0,
    passengerVehicles: parseInt(row.PASSENGERVEHICLE) || 0,
    motorcycles: parseInt(row.MOTORCYCLE) || 0,
    urbanArea: row.DEG_URBAN_NAME,
    divided: row.DIVIDED,
    statDiv: row.STAT_DIV_NAME,
  };
  
  processed.push(crash);
  
  // Aggregate stats
  if (!yearStats[year]) yearStats[year] = { total: 0, fatal: 0, serious: 0 };
  yearStats[year].total++;
  if (fatalities > 0) yearStats[year].fatal++;
  if (seriousInjuries > 0) yearStats[year].serious++;
  
  const monthKey = `${year}-${month.toString().padStart(2, '0')}`;
  monthStats[monthKey] = (monthStats[monthKey] || 0) + 1;
  
  hourStats[hour] = (hourStats[hour] || 0) + 1;
  dayStats[row.DAY_OF_WEEK] = (dayStats[row.DAY_OF_WEEK] || 0) + 1;
  severityStats[row.SEVERITY] = (severityStats[row.SEVERITY] || 0) + 1;
  typeStats[row.ACCIDENT_TYPE] = (typeStats[row.ACCIDENT_TYPE] || 0) + 1;
  lightStats[row.LIGHT_CONDITION] = (lightStats[row.LIGHT_CONDITION] || 0) + 1;
  speedZoneStats[row.SPEED_ZONE] = (speedZoneStats[row.SPEED_ZONE] || 0) + 1;
  
  if (!regionStats[row.DTP_REGION]) regionStats[row.DTP_REGION] = { total: 0, fatal: 0 };
  regionStats[row.DTP_REGION].total++;
  if (fatalities > 0) regionStats[row.DTP_REGION].fatal++;
  
  if (!lgaStats[row.LGA_NAME]) lgaStats[row.LGA_NAME] = { total: 0, fatal: 0, lat: 0, lng: 0 };
  lgaStats[row.LGA_NAME].total++;
  if (fatalities > 0) lgaStats[row.LGA_NAME].fatal++;
  lgaStats[row.LGA_NAME].lat = lat;
  lgaStats[row.LGA_NAME].lng = lng;
}

console.log(`Processed ${processed.length} valid records`);

// Create output directory
const outputDir = path.dirname(outputPath);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Save aggregated stats (smaller file for quick loading)
const stats = {
  totalCrashes: processed.length,
  totalFatalities: processed.reduce((sum, c) => sum + c.fatalities, 0),
  totalSeriousInjuries: processed.reduce((sum, c) => sum + c.seriousInjuries, 0),
  dateRange: {
    start: processed.reduce((min, c) => c.date < min ? c.date : min, processed[0].date),
    end: processed.reduce((max, c) => c.date > max ? c.date : max, processed[0].date),
  },
  byYear: Object.entries(yearStats)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([year, stats]) => ({ year: Number(year), ...stats })),
  byMonth: Object.entries(monthStats)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count })),
  byHour: Array.from({ length: 24 }, (_, i) => ({ hour: i, count: hourStats[i] || 0 })),
  byDay: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    .map(day => ({ day, count: dayStats[day] || 0 })),
  bySeverity: Object.entries(severityStats)
    .sort(([, a], [, b]) => b - a)
    .map(([severity, count]) => ({ severity, count })),
  byType: Object.entries(typeStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 15)
    .map(([type, count]) => ({ type, count })),
  byLight: Object.entries(lightStats)
    .sort(([, a], [, b]) => b - a)
    .map(([condition, count]) => ({ condition, count })),
  bySpeedZone: Object.entries(speedZoneStats)
    .sort(([, a], [, b]) => b - a)
    .map(([zone, count]) => ({ zone, count })),
  byRegion: Object.entries(regionStats)
    .sort(([, a], [, b]) => b.total - a.total)
    .map(([region, stats]) => ({ region, ...stats })),
  byLga: Object.entries(lgaStats)
    .sort(([, a], [, b]) => b.total - a.total)
    .slice(0, 50)
    .map(([lga, stats]) => ({ lga, ...stats })),
};

fs.writeFileSync(
  path.join(outputDir, 'stats.json'),
  JSON.stringify(stats, null, 2)
);

// Save sample of crashes for map (limit to most recent/severe for performance)
const mapData = processed
  .filter(c => c.fatalities > 0 || c.seriousInjuries > 0 || c.year >= 2020)
  .slice(0, 50000)
  .map(c => ({
    id: c.id,
    lat: c.lat,
    lng: c.lng,
    severity: c.severity,
    year: c.year,
    type: c.type,
    fatalities: c.fatalities,
    seriousInjuries: c.seriousInjuries,
    lga: c.lga,
  }));

fs.writeFileSync(
  path.join(outputDir, 'map-data.json'),
  JSON.stringify(mapData)
);

// Save heatmap data (aggregated grid)
const gridSize = 0.02; // ~2km grid cells
const heatmapGrid: Record<string, { lat: number; lng: number; count: number; fatal: number }> = {};

for (const crash of processed) {
  const gridLat = Math.floor(crash.lat / gridSize) * gridSize + gridSize / 2;
  const gridLng = Math.floor(crash.lng / gridSize) * gridSize + gridSize / 2;
  const key = `${gridLat.toFixed(3)},${gridLng.toFixed(3)}`;
  
  if (!heatmapGrid[key]) {
    heatmapGrid[key] = { lat: gridLat, lng: gridLng, count: 0, fatal: 0 };
  }
  heatmapGrid[key].count++;
  if (crash.fatalities > 0) heatmapGrid[key].fatal++;
}

const heatmapData = Object.values(heatmapGrid)
  .filter(cell => cell.count >= 3)
  .sort((a, b) => b.count - a.count);

fs.writeFileSync(
  path.join(outputDir, 'heatmap.json'),
  JSON.stringify(heatmapData)
);

console.log('Data processing complete!');
console.log(`Stats: ${path.join(outputDir, 'stats.json')}`);
console.log(`Map data: ${path.join(outputDir, 'map-data.json')} (${mapData.length} points)`);
console.log(`Heatmap: ${path.join(outputDir, 'heatmap.json')} (${heatmapData.length} cells)`);
