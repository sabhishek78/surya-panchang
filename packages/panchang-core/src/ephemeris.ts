import * as Astronomy from 'astronomy-engine';
import {
  getAyanamsaDeg,
  getBodyTropicalLonECT,
  getMeanRahuTropicalLon,
  getTrueRahuTropicalLon,
  normalizeDeg,
  wrapSignedDeg,
} from './ayanamsa';
import type { AyanamsaType, Location, NodeMode, SunriseMode } from './types';

/**
 * Formats a Date as YYYY-MM-DD in the given IANA timezone.
 */
export function getDateKeyInTimezone(date: Date, timeZone: string): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = fmt.formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2000';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

/**
 * Converts a local civil date & time (YYYY-MM-DD, HH:MM) in a specific IANA timezone
 * to its exact UTC Date instant without external timezone libraries (DST-safe).
 */
export function localDateTimeToUtc(
  dateKey: string,
  timeHHMM: string,
  timeZone: string
): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [hh, mm] = timeHHMM.split(':').map(Number);
  const targetAsUtc = Date.UTC(y, m - 1, d, hh || 0, mm || 0, 0, 0);

  // Two-pass offset refinement handles DST transitions accurately
  let guess = targetAsUtc;
  for (let i = 0; i < 2; i++) {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const parts = fmt.formatToParts(new Date(guess));
    const py = Number(parts.find((p) => p.type === 'year')?.value ?? y);
    const pm = Number(parts.find((p) => p.type === 'month')?.value ?? m);
    const pd = Number(parts.find((p) => p.type === 'day')?.value ?? d);
    let ph = Number(parts.find((p) => p.type === 'hour')?.value ?? hh);
    if (ph === 24) ph = 0;
    const pmin = Number(parts.find((p) => p.type === 'minute')?.value ?? mm);
    const psec = Number(parts.find((p) => p.type === 'second')?.value ?? 0);
    const actualAsUtc = Date.UTC(py, pm - 1, pd, ph, pmin, psec, 0);
    const diff = actualAsUtc - targetAsUtc;
    guess -= diff;
  }
  return new Date(guess);
}

/**
 * Adds civil days to a YYYY-MM-DD key.
 */
export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getWeekdayForDateKey(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function formatTimeInTz(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function getSunSiderealLon(date: Date, ayanamsa: AyanamsaType = 'lahiri'): number {
  const trop = getBodyTropicalLonECT(Astronomy.Body.Sun, date);
  return normalizeDeg(trop - getAyanamsaDeg(date, ayanamsa));
}

export function getMoonSiderealLon(date: Date, ayanamsa: AyanamsaType = 'lahiri'): number {
  const trop = getBodyTropicalLonECT(Astronomy.Body.Moon, date);
  return normalizeDeg(trop - getAyanamsaDeg(date, ayanamsa));
}

export function getTithiAngle(date: Date): number {
  const sun = getBodyTropicalLonECT(Astronomy.Body.Sun, date);
  const moon = getBodyTropicalLonECT(Astronomy.Body.Moon, date);
  return normalizeDeg(moon - sun);
}

export function getYogaAngle(date: Date, ayanamsa: AyanamsaType = 'lahiri'): number {
  const sun = getSunSiderealLon(date, ayanamsa);
  const moon = getMoonSiderealLon(date, ayanamsa);
  return normalizeDeg(sun + moon);
}

export interface RawGraha {
  id: string;
  siderealLon: number;
  isRetrograde: boolean;
}

export function getAllGrahaSidereal(
  date: Date,
  ayanamsa: AyanamsaType = 'lahiri',
  nodeMode: NodeMode = 'mean'
): RawGraha[] {
  const bodies: { id: string; body: Astronomy.Body }[] = [
    { id: 'Sun', body: Astronomy.Body.Sun },
    { id: 'Moon', body: Astronomy.Body.Moon },
    { id: 'Mars', body: Astronomy.Body.Mars },
    { id: 'Mercury', body: Astronomy.Body.Mercury },
    { id: 'Jupiter', body: Astronomy.Body.Jupiter },
    { id: 'Venus', body: Astronomy.Body.Venus },
    { id: 'Saturn', body: Astronomy.Body.Saturn },
  ];

  const dtMs = 6 * 3600 * 1000;
  const before = new Date(date.getTime() - dtMs);
  const after = new Date(date.getTime() + dtMs);
  const ay = getAyanamsaDeg(date, ayanamsa);

  const result: RawGraha[] = bodies.map(({ id, body }) => {
    const lon = normalizeDeg(getBodyTropicalLonECT(body, date) - ay);
    let isRetrograde = false;
    if (id !== 'Sun' && id !== 'Moon') {
      const lonBefore = normalizeDeg(getBodyTropicalLonECT(body, before) - getAyanamsaDeg(before, ayanamsa));
      const lonAfter = normalizeDeg(getBodyTropicalLonECT(body, after) - getAyanamsaDeg(after, ayanamsa));
      isRetrograde = wrapSignedDeg(lonAfter - lonBefore) < 0;
    }
    return { id, siderealLon: lon, isRetrograde };
  });

  const rawRahu = nodeMode === 'true' ? getTrueRahuTropicalLon(date) : getMeanRahuTropicalLon(date);
  const rahu = normalizeDeg(rawRahu - ay);
  const ketu = normalizeDeg(rahu + 180);
  result.push({ id: 'Rahu', siderealLon: rahu, isRetrograde: true });
  result.push({ id: 'Ketu', siderealLon: ketu, isRetrograde: true });
  return result;
}

export function getRiseSetForDay(
  dateKey: string,
  location: Location,
  sunriseMode: SunriseMode = 'upper-limb'
) {
  const observer = new Astronomy.Observer(location.lat, location.lon, location.elevation);
  const midnightUtc = localDateTimeToUtc(dateKey, '00:00', location.ianaTimezone);
  const nextMidnightUtc = localDateTimeToUtc(addDaysToDateKey(dateKey, 1), '00:00', location.ianaTimezone);
  const startTime = Astronomy.MakeTime(midnightUtc);
  const nextStart = Astronomy.MakeTime(nextMidnightUtc);

  const searchSun = (dir: 1 | -1, from: Astronomy.AstroTime) =>
    sunriseMode === 'disc-center'
      ? Astronomy.SearchAltitude(Astronomy.Body.Sun, observer, dir, from, 1.5, 0)
      : Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, dir, from, 1.5);

  const sr = searchSun(+1, startTime);
  const sunrise = sr ? sr.date : new Date(midnightUtc.getTime() + 6 * 3600000);

  const ss = searchSun(-1, Astronomy.MakeTime(sunrise));
  const sunset = ss ? ss.date : new Date(sunrise.getTime() + 12 * 3600000);

  const nsr = searchSun(+1, Astronomy.MakeTime(sunset));
  const nextSunrise = nsr ? nsr.date : new Date(sunrise.getTime() + 24 * 3600000);

  // Moonrise/Moonset falling on this local civil date
  const mr = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, +1, startTime, 1.1);
  const ms = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, startTime, 1.1);

  const moonrise = mr && mr.date < nextStart.date ? mr.date : null;
  const moonset = ms && ms.date < nextStart.date ? ms.date : null;

  return { sunrise, sunset, nextSunrise, moonrise, moonset };
}

export function getMoonInfo(date: Date): {
  illumination: number;
  elongation: number;
  phaseName: string;
} {
  const t = Astronomy.MakeTime(date);
  const illum = Astronomy.Illumination(Astronomy.Body.Moon, t);
  const elongation = getTithiAngle(date);
  let phaseName = 'Waxing Crescent';
  if (elongation < 12 || elongation >= 348) phaseName = 'New Moon (Amavasya)';
  else if (elongation < 84) phaseName = 'Waxing Crescent';
  else if (elongation < 96) phaseName = 'First Quarter';
  else if (elongation < 168) phaseName = 'Waxing Gibbous';
  else if (elongation < 192) phaseName = 'Full Moon (Purnima)';
  else if (elongation < 264) phaseName = 'Waning Gibbous';
  else if (elongation < 276) phaseName = 'Last Quarter';
  else phaseName = 'Waning Crescent';
  return {
    illumination: illum.phase_fraction,
    elongation,
    phaseName,
  };
}

/**
 * Binary-search root finder for monotonically increasing angular functions (mod 360).
 * Finds the exact instant when evalAngle(date) crosses targetDeg.
 */
export function findAngleCrossing(
  evalAngle: (d: Date) => number,
  targetDeg: number,
  direction: 'forward' | 'backward',
  startDate: Date,
  maxHours: number,
  stepMinutes = 30
): Date {
  const sign = direction === 'forward' ? 1 : -1;
  const maxMs = maxHours * 3600000;
  const stepMs = stepMinutes * 60000;

  let prevMs = startDate.getTime();
  let prevDiff = wrapSignedDeg(evalAngle(startDate) - targetDeg);

  // Bracket the zero crossing
  let loMs = prevMs;
  let hiMs = prevMs;
  let found = false;

  for (let elapsed = stepMs; elapsed <= maxMs; elapsed += stepMs) {
    const currMs = startDate.getTime() + sign * elapsed;
    const currDiff = wrapSignedDeg(evalAngle(new Date(currMs)) - targetDeg);
    if (
      Math.abs(prevDiff) < 90 &&
      Math.abs(currDiff) < 90 &&
      ((direction === 'forward' && prevDiff <= 0 && currDiff >= 0) ||
        (direction === 'backward' && prevDiff >= 0 && currDiff <= 0))
    ) {
      loMs = Math.min(prevMs, currMs);
      hiMs = Math.max(prevMs, currMs);
      found = true;
      break;
    }
    prevMs = currMs;
    prevDiff = currDiff;
  }

  if (!found) {
    return new Date(startDate.getTime() + sign * maxMs);
  }

  // Bisect to < 1 second precision
  for (let i = 0; i < 28; i++) {
    const midMs = (loMs + hiMs) / 2;
    const midDiff = wrapSignedDeg(evalAngle(new Date(midMs)) - targetDeg);
    if (midDiff < 0) loMs = midMs;
    else hiMs = midMs;
  }
  return new Date((loMs + hiMs) / 2);
}

/**
 * Finds exact surrounding New Moon (Amavasya, elongation = 0°) instants.
 */
export function findNewMoon(refDate: Date, direction: 'forward' | 'backward'): Date {
  return findAngleCrossing(getTithiAngle, 0, direction, refDate, 32 * 24, 360);
}

/**
 * Finds the exact instant the Sun crosses into the given sidereal Rashi (0 = Mesha .. 11 = Meena).
 */
export function findSankranti(
  rashiIndex: number,
  startDate: Date,
  ayanamsa: AyanamsaType = 'lahiri'
): Date {
  const targetDeg = normalizeDeg(rashiIndex * 30);
  return findAngleCrossing(
    (d) => getSunSiderealLon(d, ayanamsa),
    targetDeg,
    'forward',
    startDate,
    380 * 24,
    24 * 60
  );
}
