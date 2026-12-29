import * as Astronomy from 'astronomy-engine';
import type { AyanamsaType } from './types';

export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;

export function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function wrapSignedDeg(deg: number): number {
  const d = normalizeDeg(deg + 180) - 180;
  return d <= -180 ? d + 360 : d;
}

export function dateToJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Lahiri (Chitrapaksha) Ayanamsa in degrees for a given Date.
 * Anchored close to Indian Astronomical Ephemeris / Drik Panchang values.
 */
export function getAyanamsaDeg(date: Date, type: AyanamsaType = 'lahiri'): number {
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0; // Julian centuries since J2000.0
  // Spica / Chitrapaksha Lahiri base at J2000.0 ≈ 23°51'25.53" (23.85709233°)
  const lahiri = 23.85709233 + 1.396971278 * T + 0.0003086 * T * T;

  if (type === 'raman') {
    return lahiri - 1.4439;
  }
  if (type === 'kp') {
    // Krishnamurti Ayanamsa sits ~0.097° below Lahiri around J2000
    return lahiri - 0.097;
  }
  return lahiri;
}

/**
 * Mean Lunar Ascending Node (Rahu) tropical longitude in True Ecliptic of Date (Meeus Ch. 47).
 */
export function getMeanRahuTropicalLon(date: Date): number {
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;
  const omega =
    125.04452 -
    1934.136261 * T +
    0.0020708 * T * T +
    (T * T * T) / 450000.0;
  return normalizeDeg(omega);
}

/**
 * True Lunar Ascending Node (Rahu) tropical longitude in True Ecliptic of Date
 * (Meeus Ch. 47 mean node + primary lunar/solar perturbation corrections).
 */
export function getTrueRahuTropicalLon(date: Date): number {
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;
  const omega = getMeanRahuTropicalLon(date);
  const D = (297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG_TO_RAD;
  const M = (357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG_TO_RAD;
  const Mp = (134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG_TO_RAD;
  const F = (93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * DEG_TO_RAD;

  const correction =
    -1.4979 * Math.sin(2 * (D - F)) -
    0.15 * Math.sin(M) -
    0.1226 * Math.sin(2 * D) +
    0.1176 * Math.sin(2 * F) -
    0.0801 * Math.sin(2 * (Mp - F));

  return normalizeDeg(omega + correction);
}

/**
 * Computes apparent tropical ecliptic longitude (True Ecliptic of Date - ECT)
 * for any planet/body by rotating EQJ GeoVector via Rotation_EQJ_ECT.
 */
export function getBodyTropicalLonECT(body: Astronomy.Body, date: Date): number {
  const t = Astronomy.MakeTime(date);
  if (body === Astronomy.Body.Sun) {
    return normalizeDeg(Astronomy.SunPosition(t).elon);
  }
  if (body === Astronomy.Body.Moon) {
    return normalizeDeg(Astronomy.EclipticGeoMoon(t).lon);
  }
  const vecEQJ = Astronomy.GeoVector(body, t, true);
  const rot = Astronomy.Rotation_EQJ_ECT(t);
  const vecECT = Astronomy.RotateVector(rot, vecEQJ);
  return normalizeDeg(Math.atan2(vecECT.y, vecECT.x) * RAD_TO_DEG);
}

/**
 * Sidereal Ascendant (Lagna) longitude in degrees for a given date/time and observer coordinates.
 */
export function getAscendantSiderealLon(
  date: Date,
  latDeg: number,
  lonDeg: number,
  ayanamsaType: AyanamsaType = 'lahiri'
): number {
  const t = Astronomy.MakeTime(date);
  // Greenwich Apparent Sidereal Time in hours -> degrees
  const gastDeg = Astronomy.SiderealTime(t) * 15;
  const ramcDeg = normalizeDeg(gastDeg + lonDeg);
  const ramc = ramcDeg * DEG_TO_RAD;

  // Mean obliquity of the ecliptic (Meeus)
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;
  const epsDeg = 23.43929111 - 0.013004167 * T - 1.6389e-7 * T * T;
  const eps = epsDeg * DEG_TO_RAD;
  const phi = latDeg * DEG_TO_RAD;

  // Standard ecliptic ascendant formula (eastern horizon)
  const y = Math.cos(ramc);
  const x = -(Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(ramc));
  const tropicalAsc = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);
  return normalizeDeg(tropicalAsc - getAyanamsaDeg(date, ayanamsaType));
}
