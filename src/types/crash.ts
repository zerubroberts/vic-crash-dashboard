export interface CrashStats {
  totalCrashes: number;
  totalFatalities: number;
  totalSeriousInjuries: number;
  dateRange: {
    start: string;
    end: string;
  };
  byYear: YearStat[];
  byMonth: MonthStat[];
  byHour: HourStat[];
  byDay: DayStat[];
  bySeverity: SeverityStat[];
  byType: TypeStat[];
  byLight: LightStat[];
  bySpeedZone: SpeedZoneStat[];
  byRegion: RegionStat[];
  byLga: LgaStat[];
}

export interface YearStat {
  year: number;
  total: number;
  fatal: number;
  serious: number;
}

export interface MonthStat {
  month: string;
  count: number;
}

export interface HourStat {
  hour: number;
  count: number;
}

export interface DayStat {
  day: string;
  count: number;
}

export interface SeverityStat {
  severity: string;
  count: number;
}

export interface TypeStat {
  type: string;
  count: number;
}

export interface LightStat {
  condition: string;
  count: number;
}

export interface SpeedZoneStat {
  zone: string;
  count: number;
}

export interface RegionStat {
  region: string;
  total: number;
  fatal: number;
}

export interface LgaStat {
  lga: string;
  total: number;
  fatal: number;
  lat: number;
  lng: number;
}

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  severity: string;
  year: number;
  type: string;
  fatalities: number;
  seriousInjuries: number;
  lga: string;
}

export interface HeatmapCell {
  lat: number;
  lng: number;
  count: number;
  fatal: number;
}
