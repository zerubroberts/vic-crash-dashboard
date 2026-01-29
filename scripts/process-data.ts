import * as fs from 'fs';
import * as path from 'path';

interface CrashRecord {
  ACCIDENT_NO: string;
  ACCIDENT_DATE: string;
  ACCIDENT_TIME: string;
  ACCIDENT_TYPE: string;
  DAY_OF_WEEK: string;
  DCA_CODE_DESCRIPTION: string;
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
  INJ_OR_FATAL: string;
  FATALITY: string;
  SERIOUSINJURY: string;
  OTHERINJURY: string;
  NONINJURED: string;
  MALES: string;
  FEMALES: string;
  BICYCLIST: string;
  PEDESTRIAN: string;
  DRIVER: string;
  MOTORCYCLIST: string;
  HEAVYVEHICLE: string;
  PASSENGERVEHICLE: string;
  MOTORCYCLE: string;
  NO_OF_VEHICLES: string;
  YOUNG_DRIVER_18_25: string;
  OLD_DRIVER_75_AND_OVER: string;
  DEG_URBAN_NAME: string;
  STAT_DIV_NAME: string;
  RUN_OFFROAD: string;
}

function parseCSV(content: string): CrashRecord[] {
  const lines = content.split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/\r$/, ''));
  
  return lines.slice(1).filter(line => line.trim()).map(line => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim().replace(/\r$/, ''));
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim().replace(/\r$/, ''));
    
    const record: Record<string, string> = {};
    headers.forEach((header, i) => {
      record[header] = values[i] || '';
    });
    return record as unknown as CrashRecord;
  });
}

function processData() {
  const csvPath = path.join(__dirname, '../data/victorian_road_crash_data.csv');
  const outputDir = path.join(__dirname, '../public/data');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  console.log('Reading CSV...');
  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parseCSV(content);
  console.log(`Parsed ${records.length} records`);
  
  // Summary stats
  const summary = {
    totalCrashes: records.length,
    totalFatalities: 0,
    totalSeriousInjuries: 0,
    totalOtherInjuries: 0,
    totalPersonsInvolved: 0,
    dateRange: { min: '', max: '' },
  };
  
  // Aggregations
  const byYear: Record<string, { crashes: number; fatalities: number; serious: number; other: number }> = {};
  const byMonth: Record<string, number> = {};
  const byDayOfWeek: Record<string, number> = {};
  const byHour: Record<string, number> = {};
  const bySeverity: Record<string, number> = {};
  const byType: Record<string, number> = {};
  const byLightCondition: Record<string, number> = {};
  const bySpeedZone: Record<string, number> = {};
  const byRegion: Record<string, { crashes: number; fatalities: number; serious: number }> = {};
  const byLGA: Record<string, { crashes: number; fatalities: number; serious: number; lat: number; lng: number }> = {};
  const byRoadGeometry: Record<string, number> = {};
  const byUrbanType: Record<string, number> = {};
  
  // Vehicle involvement
  const vehicleTypes = {
    pedestrian: 0,
    cyclist: 0,
    motorcyclist: 0,
    heavyVehicle: 0,
    passengerVehicle: 0,
  };
  
  // Demographics
  const demographics = {
    male: 0,
    female: 0,
    youngDrivers: 0,
    oldDrivers: 0,
  };
  
  // Hotspot data (sample for map)
  const hotspots: { lat: number; lng: number; severity: string; date: string; type: string; road: string }[] = [];
  
  // Road rankings
  const roadCrashes: Record<string, { crashes: number; fatalities: number; serious: number }> = {};
  
  let dates: string[] = [];
  
  records.forEach((record, i) => {
    if (!record.ACCIDENT_DATE) return;
    
    const date = record.ACCIDENT_DATE;
    dates.push(date);
    
    const year = date.split('-')[0];
    const month = date.split('-')[1];
    const fatalities = parseInt(record.FATALITY) || 0;
    const serious = parseInt(record.SERIOUSINJURY) || 0;
    const other = parseInt(record.OTHERINJURY) || 0;
    const persons = parseInt(record.TOTAL_PERSONS) || 0;
    
    summary.totalFatalities += fatalities;
    summary.totalSeriousInjuries += serious;
    summary.totalOtherInjuries += other;
    summary.totalPersonsInvolved += persons;
    
    // By year
    if (!byYear[year]) byYear[year] = { crashes: 0, fatalities: 0, serious: 0, other: 0 };
    byYear[year].crashes++;
    byYear[year].fatalities += fatalities;
    byYear[year].serious += serious;
    byYear[year].other += other;
    
    // By month
    byMonth[month] = (byMonth[month] || 0) + 1;
    
    // By day of week
    const day = record.DAY_OF_WEEK;
    byDayOfWeek[day] = (byDayOfWeek[day] || 0) + 1;
    
    // By hour
    if (record.ACCIDENT_TIME) {
      const hour = record.ACCIDENT_TIME.split(':')[0];
      byHour[hour] = (byHour[hour] || 0) + 1;
    }
    
    // By severity
    const severity = record.SEVERITY || 'Unknown';
    bySeverity[severity] = (bySeverity[severity] || 0) + 1;
    
    // By type
    const type = record.ACCIDENT_TYPE || 'Unknown';
    byType[type] = (byType[type] || 0) + 1;
    
    // By light condition
    const light = record.LIGHT_CONDITION || 'Unknown';
    byLightCondition[light] = (byLightCondition[light] || 0) + 1;
    
    // By speed zone
    const speed = record.SPEED_ZONE || 'Unknown';
    bySpeedZone[speed] = (bySpeedZone[speed] || 0) + 1;
    
    // By region
    const region = record.DTP_REGION || 'Unknown';
    if (!byRegion[region]) byRegion[region] = { crashes: 0, fatalities: 0, serious: 0 };
    byRegion[region].crashes++;
    byRegion[region].fatalities += fatalities;
    byRegion[region].serious += serious;
    
    // By LGA
    const lga = record.LGA_NAME || 'Unknown';
    const lat = parseFloat(record.LATITUDE);
    const lng = parseFloat(record.LONGITUDE);
    if (!byLGA[lga]) byLGA[lga] = { crashes: 0, fatalities: 0, serious: 0, lat: 0, lng: 0 };
    byLGA[lga].crashes++;
    byLGA[lga].fatalities += fatalities;
    byLGA[lga].serious += serious;
    if (lat && lng && !byLGA[lga].lat) {
      byLGA[lga].lat = lat;
      byLGA[lga].lng = lng;
    }
    
    // By road geometry
    const geometry = record.ROAD_GEOMETRY || 'Unknown';
    byRoadGeometry[geometry] = (byRoadGeometry[geometry] || 0) + 1;
    
    // By urban type
    const urban = record.DEG_URBAN_NAME || 'Unknown';
    byUrbanType[urban] = (byUrbanType[urban] || 0) + 1;
    
    // Vehicle types
    if (parseInt(record.PEDESTRIAN) > 0) vehicleTypes.pedestrian++;
    if (parseInt(record.BICYCLIST) > 0) vehicleTypes.cyclist++;
    if (parseInt(record.MOTORCYCLIST) > 0) vehicleTypes.motorcyclist++;
    if (parseInt(record.HEAVYVEHICLE) > 0) vehicleTypes.heavyVehicle++;
    if (parseInt(record.PASSENGERVEHICLE) > 0) vehicleTypes.passengerVehicle++;
    
    // Demographics
    demographics.male += parseInt(record.MALES) || 0;
    demographics.female += parseInt(record.FEMALES) || 0;
    demographics.youngDrivers += parseInt(record.YOUNG_DRIVER_18_25) || 0;
    demographics.oldDrivers += parseInt(record.OLD_DRIVER_75_AND_OVER) || 0;
    
    // Road crashes
    const road = record.ROAD_NAME || 'Unknown';
    if (road !== 'Unknown' && road.length > 0) {
      if (!roadCrashes[road]) roadCrashes[road] = { crashes: 0, fatalities: 0, serious: 0 };
      roadCrashes[road].crashes++;
      roadCrashes[road].fatalities += fatalities;
      roadCrashes[road].serious += serious;
    }
    
    // Sample hotspots (every 50th record with valid coords for fatal/serious)
    if (lat && lng && (fatalities > 0 || serious > 0) && i % 10 === 0) {
      hotspots.push({
        lat,
        lng,
        severity: fatalities > 0 ? 'Fatal' : 'Serious',
        date,
        type: record.ACCIDENT_TYPE,
        road: record.ROAD_NAME,
      });
    }
  });
  
  dates.sort();
  summary.dateRange = { min: dates[0], max: dates[dates.length - 1] };
  
  // Format data for charts
  const yearData = Object.entries(byYear)
    .map(([year, data]) => ({ year, ...data }))
    .sort((a, b) => a.year.localeCompare(b.year));
  
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthData = Object.entries(byMonth)
    .map(([month, count]) => ({ month: monthNames[parseInt(month) - 1], crashes: count }))
    .sort((a, b) => monthNames.indexOf(a.month) - monthNames.indexOf(b.month));
  
  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const dayData = Object.entries(byDayOfWeek)
    .map(([day, count]) => ({ day, crashes: count }))
    .sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));
  
  const hourData = Object.entries(byHour)
    .map(([hour, count]) => ({ hour: `${hour}:00`, crashes: count }))
    .sort((a, b) => parseInt(a.hour) - parseInt(b.hour));
  
  const severityData = Object.entries(bySeverity)
    .map(([severity, count]) => ({ severity, count }))
    .sort((a, b) => b.count - a.count);
  
  const typeData = Object.entries(byType)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  
  const lightData = Object.entries(byLightCondition)
    .map(([condition, count]) => ({ condition, count }))
    .sort((a, b) => b.count - a.count);
  
  const speedData = Object.entries(bySpeedZone)
    .map(([zone, count]) => ({ zone, count }))
    .filter(d => d.zone !== 'Not known' && d.zone !== 'Unknown')
    .sort((a, b) => {
      const aNum = parseInt(a.zone) || 999;
      const bNum = parseInt(b.zone) || 999;
      return aNum - bNum;
    });
  
  const regionData = Object.entries(byRegion)
    .map(([region, data]) => ({ region, ...data }))
    .sort((a, b) => b.crashes - a.crashes);
  
  const lgaData = Object.entries(byLGA)
    .map(([lga, data]) => ({ lga, ...data }))
    .filter(d => d.lat && d.lng)
    .sort((a, b) => b.crashes - a.crashes)
    .slice(0, 50);
  
  const geometryData = Object.entries(byRoadGeometry)
    .map(([geometry, count]) => ({ geometry, count }))
    .sort((a, b) => b.count - a.count);
  
  const urbanData = Object.entries(byUrbanType)
    .map(([type, count]) => ({ type, count }))
    .filter(d => d.type !== 'Unknown' && d.type.length > 0)
    .sort((a, b) => b.count - a.count);
  
  // Top dangerous roads
  const topRoads = Object.entries(roadCrashes)
    .map(([road, data]) => ({ road, ...data }))
    .sort((a, b) => b.fatalities + b.serious - (a.fatalities + a.serious))
    .slice(0, 20);
  
  // Write all data files
  const output = {
    summary,
    yearData,
    monthData,
    dayData,
    hourData,
    severityData,
    typeData,
    lightData,
    speedData,
    regionData,
    lgaData,
    geometryData,
    urbanData,
    vehicleTypes,
    demographics,
    topRoads,
    hotspots: hotspots.slice(0, 5000), // Limit for performance
  };
  
  fs.writeFileSync(path.join(outputDir, 'dashboard-data.json'), JSON.stringify(output, null, 2));
  console.log('Written dashboard-data.json');
  
  // Generate key insights
  const insights = {
    mostDangerousDay: dayData.reduce((a, b) => a.crashes > b.crashes ? a : b),
    mostDangerousHour: hourData.reduce((a, b) => a.crashes > b.crashes ? a : b),
    mostDangerousMonth: monthData.reduce((a, b) => a.crashes > b.crashes ? a : b),
    safestDay: dayData.reduce((a, b) => a.crashes < b.crashes ? a : b),
    fatalityRate: ((summary.totalFatalities / summary.totalCrashes) * 100).toFixed(2),
    mostCommonType: typeData[0],
    mostDangerousRegion: regionData.reduce((a, b) => 
      (a.fatalities + a.serious) > (b.fatalities + b.serious) ? a : b
    ),
    yearWithMostCrashes: yearData.reduce((a, b) => a.crashes > b.crashes ? a : b),
    yearWithMostFatalities: yearData.reduce((a, b) => a.fatalities > b.fatalities ? a : b),
    darkConditionCrashes: lightData.filter(d => d.condition.includes('Dark')).reduce((sum, d) => sum + d.count, 0),
    intersectionCrashes: geometryData.filter(d => d.geometry.includes('intersection')).reduce((sum, d) => sum + d.count, 0),
  };
  
  fs.writeFileSync(path.join(outputDir, 'insights.json'), JSON.stringify(insights, null, 2));
  console.log('Written insights.json');
  
  console.log('\n=== KEY INSIGHTS ===');
  console.log(`Total crashes: ${summary.totalCrashes.toLocaleString()}`);
  console.log(`Total fatalities: ${summary.totalFatalities.toLocaleString()}`);
  console.log(`Total serious injuries: ${summary.totalSeriousInjuries.toLocaleString()}`);
  console.log(`Date range: ${summary.dateRange.min} to ${summary.dateRange.max}`);
  console.log(`Most dangerous day: ${insights.mostDangerousDay.day} (${insights.mostDangerousDay.crashes.toLocaleString()} crashes)`);
  console.log(`Most dangerous hour: ${insights.mostDangerousHour.hour} (${insights.mostDangerousHour.crashes.toLocaleString()} crashes)`);
  console.log(`Most dangerous month: ${insights.mostDangerousMonth.month} (${insights.mostDangerousMonth.crashes.toLocaleString()} crashes)`);
  console.log(`Most common crash type: ${insights.mostCommonType.type} (${insights.mostCommonType.count.toLocaleString()} crashes)`);
  console.log(`Crashes in dark conditions: ${insights.darkConditionCrashes.toLocaleString()}`);
}

processData();
