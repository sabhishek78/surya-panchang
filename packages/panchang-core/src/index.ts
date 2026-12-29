export * from './types';
export * from './constants';
export * from './ayanamsa';
export * from './ephemeris';
export * from './timings';
export * from './panchang';
export * from './festivals';
export * from './eclipses';
export * from './personalization';
export * from './sankalpa';
export * from './kundali';
export * from './muhurat-finder';
export * from './ics';

import { formatTimeInTz } from './ephemeris';
import { getUpcomingFestivals } from './festivals';
import type { PanchangDay, WidgetPayload } from './types';

/**
 * Generates a compact, offline-ready payload suitable for iOS WidgetKit / Android Glance widgets.
 */
export function buildWidgetPayload(day: PanchangDay, now: Date = new Date()): WidgetPayload {
  const tz = day.location.ianaTimezone;
  const rahu = day.muhurats.find((m) => m.id === 'rahu-kaal');
  const activeMuh = day.muhurats.find(
    (m) => now.getTime() >= m.startTime.getTime() && now.getTime() < m.endTime.getTime()
  );
  const upcoming = getUpcomingFestivals(now, day.location, day.options, 1)[0];

  return {
    updatedAtIso: now.toISOString(),
    cityName: day.location.name,
    tithiName: day.tithi.name,
    tithiEndsAt: formatTimeInTz(day.tithi.endTime, tz),
    paksha: day.paksha,
    nakshatraName: day.nakshatra.name,
    moonIlluminationPct: Math.round(day.moonIllumination * 100),
    sunrise: formatTimeInTz(day.sunrise, tz),
    sunset: formatTimeInTz(day.sunset, tz),
    rahuKaal: rahu ? `${formatTimeInTz(rahu.startTime, tz)} – ${formatTimeInTz(rahu.endTime, tz)}` : '—',
    activeWindowLabel: activeMuh ? `${activeMuh.name} active` : 'Standard window',
    activeWindowKind: activeMuh ? activeMuh.kind : 'neutral',
    nextFestival: upcoming ? { name: upcoming.name, dateKey: upcoming.dateKey } : undefined,
  };
}
