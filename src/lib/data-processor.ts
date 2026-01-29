import Papa from 'papaparse';
import { CrashRecord, ProcessedStats, DAY_ORDER, MONTH_NAMES } from './types';

// Grid cell size for heatmap clustering (in degrees, ~1km)
const GRID_SIZE = 0.01;

function roundToGrid(val: number): number {
  return Math.round(val / GRID_SIZE) * GRID_SIZE;
}

export async function loadCrashData(url: string): Promise<CrashRecord[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data as CrashRecord[]);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
}

export function processData(records: CrashRecord[]): ProcessedStats {
  const stats: ProcessedStats = {
    total: records.length,
    fatalities: 0,
    seriousInjuries: 0,
    otherInjuries: 0,
    byYear: {},
    byMonth: {},
    byDayOfWeek: {},
    byHour: {},
    bySeverity: {},
    byLightCondition: {},
    bySpeedZone: {},
    byAccidentType: {},
    byRegion: {},
    byLGA: {},
    byRoadType: {},
    hotspots: [],
    demographics: {
      males: 0,
      females: 0,
      youngDrivers: 0,
      oldDrivers: 0,
      pedestrians: 0,
      cyclists: 0,
      motorcyclists: 0,
    },
    vehicleTypes: {},
    timePatterns: {
      weekdayPeak: '',
      weekendPeak: '',
      safestTime: '',
      mostDangerous: '',
    },
  };

  // Grid for hotspot calculation
  const grid: Record<string, { count: number; fatal: number; serious: number; lat: number; lng: number }> = {};

  // Hour counts for weekday vs weekend
  const weekdayHours: Record<number, number> = {};
  const weekendHours: Record<number, number> = {};

  records.forEach((record) => {
    // Parse date
    const date = new Date(record.ACCIDENT_DATE);
    const year = date.getFullYear().toString();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    
    // Parse time
    const hour = record.ACCIDENT_TIME ? parseInt(record.ACCIDENT_TIME.split(':')[0]) : 0;

    // Count by year
    stats.byYear[year] = (stats.byYear[year] || 0) + 1;

    // Count by month
    stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;

    // Count by day of week
    const day = record.DAY_OF_WEEK || 'Unknown';
    stats.byDayOfWeek[day] = (stats.byDayOfWeek[day] || 0) + 1;

    // Count by hour
    const hourKey = hour.toString().padStart(2, '0');
    stats.byHour[hourKey] = (stats.byHour[hourKey] || 0) + 1;

    // Weekday vs weekend hours
    const isWeekend = day === 'Saturday' || day === 'Sunday';
    if (isWeekend) {
      weekendHours[hour] = (weekendHours[hour] || 0) + 1;
    } else {
      weekdayHours[hour] = (weekdayHours[hour] || 0) + 1;
    }

    // Count by severity
    const severity = record.SEVERITY || 'Unknown';
    stats.bySeverity[severity] = (stats.bySeverity[severity] || 0) + 1;

    // Aggregate injury counts
    stats.fatalities += record.FATALITY || 0;
    stats.seriousInjuries += record.SERIOUSINJURY || 0;
    stats.otherInjuries += record.OTHERINJURY || 0;

    // Count by light condition
    const light = record.LIGHT_CONDITION || 'Unknown';
    stats.byLightCondition[light] = (stats.byLightCondition[light] || 0) + 1;

    // Count by speed zone
    const speed = record.SPEED_ZONE || 'Unknown';
    stats.bySpeedZone[speed] = (stats.bySpeedZone[speed] || 0) + 1;

    // Count by accident type
    const type = record.ACCIDENT_TYPE || 'Unknown';
    stats.byAccidentType[type] = (stats.byAccidentType[type] || 0) + 1;

    // Count by region
    const region = record.DTP_REGION || 'Unknown';
    stats.byRegion[region] = (stats.byRegion[region] || 0) + 1;

    // Count by LGA
    const lga = record.LGA_NAME || 'Unknown';
    if (!stats.byLGA[lga]) {
      stats.byLGA[lga] = { total: 0, fatal: 0, serious: 0 };
    }
    stats.byLGA[lga].total += 1;
    stats.byLGA[lga].fatal += record.FATALITY || 0;
    stats.byLGA[lga].serious += record.SERIOUSINJURY || 0;

    // Count by road type
    const roadType = record.RMA || record.ROAD_TYPE || 'Unknown';
    stats.byRoadType[roadType] = (stats.byRoadType[roadType] || 0) + 1;

    // Demographics
    stats.demographics.males += record.MALES || 0;
    stats.demographics.females += record.FEMALES || 0;
    stats.demographics.youngDrivers += record.YOUNG_DRIVER_18_25 || 0;
    stats.demographics.oldDrivers += record.OLD_DRIVER_75_AND_OVER || 0;
    stats.demographics.pedestrians += record.PEDESTRIAN || 0;
    stats.demographics.cyclists += record.BICYCLIST || 0;
    stats.demographics.motorcyclists += record.MOTORCYCLIST || 0;

    // Vehicle types
    if (record.HEAVYVEHICLE) stats.vehicleTypes['Heavy Vehicle'] = (stats.vehicleTypes['Heavy Vehicle'] || 0) + record.HEAVYVEHICLE;
    if (record.PASSENGERVEHICLE) stats.vehicleTypes['Passenger Vehicle'] = (stats.vehicleTypes['Passenger Vehicle'] || 0) + record.PASSENGERVEHICLE;
    if (record.MOTORCYCLE) stats.vehicleTypes['Motorcycle'] = (stats.vehicleTypes['Motorcycle'] || 0) + record.MOTORCYCLE;
    if (record.PT_VEHICLE) stats.vehicleTypes['Public Transport'] = (stats.vehicleTypes['Public Transport'] || 0) + record.PT_VEHICLE;

    // Hotspot grid
    if (record.LATITUDE && record.LONGITUDE) {
      const gridKey = `${roundToGrid(record.LATITUDE)},${roundToGrid(record.LONGITUDE)}`;
      if (!grid[gridKey]) {
        grid[gridKey] = {
          count: 0,
          fatal: 0,
          serious: 0,
          lat: roundToGrid(record.LATITUDE),
          lng: roundToGrid(record.LONGITUDE),
        };
      }
      grid[gridKey].count += 1;
      grid[gridKey].fatal += record.FATALITY || 0;
      grid[gridKey].serious += record.SERIOUSINJURY || 0;
    }
  });

  // Convert grid to hotspots array (filter for significant clusters)
  stats.hotspots = Object.values(grid)
    .filter((cell) => cell.count >= 5) // Minimum 5 crashes to be a hotspot
    .map((cell) => ({
      lat: cell.lat,
      lng: cell.lng,
      count: cell.count,
      severity: cell.fatal * 10 + cell.serious * 3 + (cell.count - cell.fatal - cell.serious),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 1000); // Top 1000 hotspots

  // Calculate time patterns
  const findPeakHour = (hours: Record<number, number>): string => {
    let maxHour = 0;
    let maxCount = 0;
    for (const [hour, count] of Object.entries(hours)) {
      if (count > maxCount) {
        maxCount = count;
        maxHour = parseInt(hour);
      }
    }
    return `${maxHour}:00 - ${maxHour + 1}:00`;
  };

  stats.timePatterns.weekdayPeak = findPeakHour(weekdayHours);
  stats.timePatterns.weekendPeak = findPeakHour(weekendHours);

  // Find safest and most dangerous times
  let minHour = 0, minCount = Infinity;
  let maxHour = 0, maxCount = 0;
  for (const [hour, count] of Object.entries(stats.byHour)) {
    const h = parseInt(hour);
    if (count < minCount) { minCount = count; minHour = h; }
    if (count > maxCount) { maxCount = count; maxHour = h; }
  }
  stats.timePatterns.safestTime = `${minHour}:00 - ${minHour + 1}:00`;
  stats.timePatterns.mostDangerous = `${maxHour}:00 - ${maxHour + 1}:00`;

  return stats;
}

// Format helpers
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-AU').format(num);
}

export function formatPercent(num: number, total: number): string {
  return ((num / total) * 100).toFixed(1) + '%';
}

// Chart data transformers
export function getYearlyTrendData(byYear: Record<string, number>) {
  return Object.entries(byYear)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, count]) => ({ year, crashes: count }));
}

export function getMonthlyData(byMonth: Record<string, number>) {
  return Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({
      month: MONTH_NAMES[parseInt(month) - 1],
      crashes: count,
    }));
}

export function getDayOfWeekData(byDay: Record<string, number>) {
  return DAY_ORDER.map((day) => ({
    day: day.slice(0, 3),
    crashes: byDay[day] || 0,
    fullDay: day,
  }));
}

export function getHourlyData(byHour: Record<string, number>) {
  return Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    return {
      hour: `${i}:00`,
      crashes: byHour[hour] || 0,
    };
  });
}

export function getSeverityData(bySeverity: Record<string, number>) {
  const order = ['Fatal accident', 'Serious injury accident', 'Other injury accident'];
  return order.map((severity) => ({
    name: severity.replace(' accident', ''),
    value: bySeverity[severity] || 0,
    color: severity === 'Fatal accident' ? '#dc2626' :
           severity === 'Serious injury accident' ? '#f97316' : '#eab308',
  }));
}

export function getTopLGAs(byLGA: Record<string, { total: number; fatal: number; serious: number }>, limit = 15) {
  return Object.entries(byLGA)
    .sort(([, a], [, b]) => b.total - a.total)
    .slice(0, limit)
    .map(([name, data]) => ({
      name,
      total: data.total,
      fatal: data.fatal,
      serious: data.serious,
    }));
}

export function getLightConditionData(byLight: Record<string, number>) {
  const categories = {
    'Day': 0,
    'Dusk/Dawn': 0,
    'Dark - Street lights': 0,
    'Dark - No lights': 0,
  };

  for (const [condition, count] of Object.entries(byLight)) {
    if (condition.includes('Day')) {
      categories['Day'] += count;
    } else if (condition.includes('Dusk') || condition.includes('Dawn')) {
      categories['Dusk/Dawn'] += count;
    } else if (condition.includes('Dark') && condition.includes('lights on')) {
      categories['Dark - Street lights'] += count;
    } else if (condition.includes('Dark')) {
      categories['Dark - No lights'] += count;
    }
  }

  return Object.entries(categories).map(([name, value]) => ({ name, value }));
}

export function getSpeedZoneData(bySpeed: Record<string, number>) {
  return Object.entries(bySpeed)
    .filter(([zone]) => zone !== 'Unknown' && zone !== 'Other speed limit')
    .sort(([a], [b]) => {
      const numA = parseInt(a);
      const numB = parseInt(b);
      return numA - numB;
    })
    .map(([zone, count]) => ({
      zone: zone.replace(' km/hr', ''),
      crashes: count,
    }));
}
