// Dashboard data types

export interface DashboardSummary {
  totalCrashes: number;
  totalFatalities: number;
  totalSeriousInjuries: number;
  totalOtherInjuries: number;
  totalPersonsInvolved: number;
  dateRange: {
    min: string;
    max: string;
  };
}

export interface YearData {
  year: string;
  crashes: number;
  fatalities: number;
  serious: number;
  other: number;
}

export interface MonthData {
  month: string;
  crashes: number;
}

export interface DayData {
  day: string;
  crashes: number;
}

export interface HourData {
  hour: string;
  crashes: number;
}

export interface SeverityData {
  severity: string;
  count: number;
}

export interface TypeData {
  type: string;
  count: number;
}

export interface LightData {
  condition: string;
  count: number;
}

export interface SpeedData {
  zone: string;
  count: number;
}

export interface RegionData {
  region: string;
  crashes: number;
  fatalities: number;
  serious: number;
}

export interface LGAData {
  lga: string;
  crashes: number;
  fatalities: number;
  serious: number;
  lat: number;
  lng: number;
}

export interface GeometryData {
  geometry: string;
  count: number;
}

export interface UrbanData {
  type: string;
  count: number;
}

export interface VehicleTypes {
  pedestrian: number;
  cyclist: number;
  motorcyclist: number;
  heavyVehicle: number;
  passengerVehicle: number;
}

export interface Demographics {
  male: number;
  female: number;
  youngDrivers: number;
  oldDrivers: number;
}

export interface TopRoad {
  road: string;
  crashes: number;
  fatalities: number;
  serious: number;
}

export interface Hotspot {
  lat: number;
  lng: number;
  severity: string;
  date: string;
  type: string;
  road: string;
}

export interface DashboardData {
  summary: DashboardSummary;
  yearData: YearData[];
  monthData: MonthData[];
  dayData: DayData[];
  hourData: HourData[];
  severityData: SeverityData[];
  typeData: TypeData[];
  lightData: LightData[];
  speedData: SpeedData[];
  regionData: RegionData[];
  lgaData: LGAData[];
  geometryData: GeometryData[];
  urbanData: UrbanData[];
  vehicleTypes: VehicleTypes;
  demographics: Demographics;
  topRoads: TopRoad[];
  hotspots: Hotspot[];
}

export interface Insights {
  mostDangerousDay: DayData;
  mostDangerousHour: HourData;
  mostDangerousMonth: MonthData;
  safestDay: DayData;
  fatalityRate: string;
  mostCommonType: TypeData;
  mostDangerousRegion: RegionData;
  yearWithMostCrashes: YearData;
  yearWithMostFatalities: YearData;
  darkConditionCrashes: number;
  intersectionCrashes: number;
}
