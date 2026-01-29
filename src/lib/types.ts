// Victorian Crash Data Types

export interface CrashRecord {
  ACCIDENT_NO: string;
  ACCIDENT_DATE: string;
  ACCIDENT_TIME: string;
  ACCIDENT_TYPE: string;
  DAY_OF_WEEK: string;
  DCA_CODE: string;
  DCA_CODE_DESCRIPTION: string;
  LIGHT_CONDITION: string;
  POLICE_ATTEND: string;
  ROAD_GEOMETRY: string;
  SEVERITY: string;
  SPEED_ZONE: string;
  RUN_OFFROAD: string;
  ROAD_NAME: string;
  ROAD_TYPE: string;
  ROAD_ROUTE_1: string;
  LGA_NAME: string;
  DTP_REGION: string;
  LATITUDE: number;
  LONGITUDE: number;
  VICGRID_X: number;
  VICGRID_Y: number;
  TOTAL_PERSONS: number;
  INJ_OR_FATAL: number;
  FATALITY: number;
  SERIOUSINJURY: number;
  OTHERINJURY: number;
  NONINJURED: number;
  MALES: number;
  FEMALES: number;
  BICYCLIST: number;
  PASSENGER: number;
  DRIVER: number;
  PEDESTRIAN: number;
  PILLION: number;
  MOTORCYCLIST: number;
  UNKNOWN: number;
  PED_CYCLIST_5_12: number;
  PED_CYCLIST_13_18: number;
  OLD_PED_65_AND_OVER: number;
  OLD_DRIVER_75_AND_OVER: number;
  YOUNG_DRIVER_18_25: number;
  NO_OF_VEHICLES: number;
  HEAVYVEHICLE: number;
  PASSENGERVEHICLE: number;
  MOTORCYCLE: number;
  PT_VEHICLE: number;
  DEG_URBAN_NAME: string;
  SRNS: string;
  RMA: string;
  DIVIDED: string;
  STAT_DIV_NAME: string;
}

export interface ProcessedStats {
  total: number;
  fatalities: number;
  seriousInjuries: number;
  otherInjuries: number;
  byYear: Record<string, number>;
  byMonth: Record<string, number>;
  byDayOfWeek: Record<string, number>;
  byHour: Record<string, number>;
  bySeverity: Record<string, number>;
  byLightCondition: Record<string, number>;
  bySpeedZone: Record<string, number>;
  byAccidentType: Record<string, number>;
  byRegion: Record<string, number>;
  byLGA: Record<string, { total: number; fatal: number; serious: number }>;
  byRoadType: Record<string, number>;
  hotspots: Array<{ lat: number; lng: number; count: number; severity: number }>;
  demographics: {
    males: number;
    females: number;
    youngDrivers: number;
    oldDrivers: number;
    pedestrians: number;
    cyclists: number;
    motorcyclists: number;
  };
  vehicleTypes: Record<string, number>;
  timePatterns: {
    weekdayPeak: string;
    weekendPeak: string;
    safestTime: string;
    mostDangerous: string;
  };
}

export type SeverityLevel = 'Fatal accident' | 'Serious injury accident' | 'Other injury accident';

export const SEVERITY_COLORS: Record<string, string> = {
  'Fatal accident': '#dc2626',
  'Serious injury accident': '#f97316',
  'Other injury accident': '#eab308',
};

export const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
