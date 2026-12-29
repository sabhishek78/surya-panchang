import * as Astronomy from 'astronomy-engine';
import { getDateKeyInTimezone } from './ephemeris';
import type { EclipseEvent, Location } from './types';

const eclipseCache = new Map<string, EclipseEvent[]>();

function isMoonAboveHorizon(date: Date, observer: Astronomy.Observer): boolean {
  const t = Astronomy.MakeTime(date);
  const eq = Astronomy.Equator(Astronomy.Body.Moon, t, observer, true, true);
  const hor = Astronomy.Horizon(t, observer, eq.ra, eq.dec, 'normal');
  return hor.altitude > 0;
}

function capitalize(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/**
 * Computes all Solar (Surya Grahan) and Lunar (Chandra Grahan) eclipses occurring
 * in a given Gregorian year for the observer's exact location, including local
 * visibility and classical Sutak Kaal timings (12h prior for Solar, 9h prior for Lunar
 * when visible locally and non-penumbral).
 */
export function computeYearEclipses(year: number, location: Location): EclipseEvent[] {
  const cacheKey = `${year}|${location.id}|${location.lat.toFixed(2)}|${location.lon.toFixed(2)}`;
  const cached = eclipseCache.get(cacheKey);
  if (cached) return cached;

  const observer = new Astronomy.Observer(location.lat, location.lon, location.elevation);
  const results: EclipseEvent[] = [];

  const searchStart = new Date(Date.UTC(year - 1, 11, 20, 0, 0, 0));
  const searchEndMs = Date.UTC(year + 1, 0, 5, 0, 0, 0);

  // ---- Lunar Eclipses (Chandra Grahan) ----
  let lunar = Astronomy.SearchLunarEclipse(searchStart);
  for (let guard = 0; guard < 12; guard++) {
    const peakTime = lunar.peak.date;
    if (peakTime.getTime() > searchEndMs) break;

    const kindStr = String(lunar.kind).toLowerCase() as EclipseEvent['eclipseType'];
    const halfMinutes =
      kindStr === 'penumbral'
        ? lunar.sd_penum
        : lunar.sd_partial > 0
        ? lunar.sd_partial
        : lunar.sd_penum;

    const startTime = new Date(peakTime.getTime() - halfMinutes * 60000);
    const endTime = new Date(peakTime.getTime() + halfMinutes * 60000);
    const dateKey = getDateKeyInTimezone(peakTime, location.ianaTimezone);

    if (dateKey.startsWith(`${year}-`)) {
      const visibleLocally =
        isMoonAboveHorizon(startTime, observer) ||
        isMoonAboveHorizon(peakTime, observer) ||
        isMoonAboveHorizon(endTime, observer);

      const hasSutak = visibleLocally && kindStr !== 'penumbral';
      const obscurationPct = Math.round(Math.max(0, Math.min(1, lunar.obscuration ?? 0)) * 100);

      results.push({
        id: `lunar-eclipse-${dateKey}-${kindStr}`,
        kind: 'lunar',
        eclipseType: kindStr,
        name: `${capitalize(kindStr)} Lunar Eclipse (Chandra Grahan)`,
        sanskrit: 'चन्द्र ग्रहण',
        dateKey,
        visibleLocally,
        obscurationPct,
        startTime,
        peakTime,
        endTime,
        sutakStart: hasSutak ? new Date(startTime.getTime() - 9 * 3600000) : undefined,
        sutakEnd: hasSutak ? endTime : undefined,
        visibilityNote: !visibleLocally
          ? `Moon is below the horizon in ${location.name} during this eclipse — no local Sutak observed.`
          : kindStr === 'penumbral'
          ? `Penumbral lunar eclipse (Upachaya Chandra Grahan) — subtle darkening; traditionally no strict Sutak.`
          : `Visible from ${location.name}. Traditional Sutak begins 9 hours before partial contact.`,
      });
    }

    lunar = Astronomy.NextLunarEclipse(peakTime);
  }

  // ---- Local Solar Eclipses (Surya Grahan) ----
  let solar = Astronomy.SearchLocalSolarEclipse(searchStart, observer);
  for (let guard = 0; guard < 12; guard++) {
    const peakTime = solar.peak.time.date;
    if (peakTime.getTime() > searchEndMs) break;

    const kindStr = String(solar.kind).toLowerCase() as EclipseEvent['eclipseType'];
    const startTime = solar.partial_begin ? solar.partial_begin.time.date : peakTime;
    const endTime = solar.partial_end ? solar.partial_end.time.date : peakTime;
    const dateKey = getDateKeyInTimezone(peakTime, location.ianaTimezone);

    if (dateKey.startsWith(`${year}-`)) {
      const visibleLocally =
        solar.peak.altitude > 0 ||
        (solar.partial_begin ? solar.partial_begin.altitude > 0 : false) ||
        (solar.partial_end ? solar.partial_end.altitude > 0 : false);

      const obscurationPct = Math.round(Math.max(0, Math.min(1, solar.obscuration ?? 0)) * 100);

      results.push({
        id: `solar-eclipse-${dateKey}-${kindStr}`,
        kind: 'solar',
        eclipseType: kindStr,
        name: `${capitalize(kindStr)} Solar Eclipse (Surya Grahan)`,
        sanskrit: 'सूर्य ग्रहण',
        dateKey,
        visibleLocally,
        obscurationPct,
        startTime,
        peakTime,
        endTime,
        sutakStart: visibleLocally ? new Date(startTime.getTime() - 12 * 3600000) : undefined,
        sutakEnd: visibleLocally ? endTime : undefined,
        visibilityNote: visibleLocally
          ? `Visible from ${location.name} (${obscurationPct}% max obscuration). Traditional Sutak begins 12 hours before first contact.`
          : `Below the horizon or not visible from ${location.name} — no local Sutak observed.`,
      });
    }

    solar = Astronomy.NextLocalSolarEclipse(peakTime, observer);
  }

  results.sort((a, b) => a.peakTime.getTime() - b.peakTime.getTime());
  eclipseCache.set(cacheKey, results);
  return results;
}
