import { getAscendantSiderealLon, getAyanamsaDeg, normalizeDeg, wrapSignedDeg } from './ayanamsa';
import {
  GRAHA_SANSKRIT,
  GRAHA_SHORT,
  NAKSHATRA_META,
  RASHI_META,
  VIMSHOTTARI_ORDER,
} from './constants';
import { getAllGrahaSidereal, getDateKeyInTimezone, getRiseSetForDay, localDateTimeToUtc } from './ephemeris';
import type {
  AyanamsaType,
  DashaAntardasha,
  DashaPeriod,
  DashaPratyantar,
  GrahaPosition,
  KootaScore,
  KundaliChart,
  Location,
  MatchmakingResult,
  NodeMode,
  TransitHighlight,
} from './types';

// ---- Divisional Chart (Amsa) Calculations ----
/** D3 Drekkana (each 10°: 1st, 5th, 9th from sign) */
export function getDrekkanaRashiIndex(siderealLon: number): number {
  const r = Math.floor(siderealLon / 30) % 12;
  const part = Math.floor((siderealLon % 30) / 10);
  return (r + part * 4) % 12;
}

/** D9 Navamsha (each 3°20') */
export function getNavamshaRashiIndex(siderealLon: number): number {
  const r = Math.floor(siderealLon / 30) % 12;
  const part = Math.floor((siderealLon % 30) / (30 / 9));
  const elemStart = [0, 9, 6, 3][r % 4];
  return (elemStart + part) % 12;
}

/** D20 Vimshamsha (spirituality & Guru stature — each 1°30') */
export function getVimshamshaRashiIndex(siderealLon: number): number {
  const r = Math.floor(siderealLon / 30) % 12;
  const part = Math.floor((siderealLon % 30) / 1.5);
  // Movable->Mesha(0), Fixed->Dhanu(8), Dual->Simha(4)
  const mod = r % 3;
  const start = mod === 0 ? 0 : mod === 1 ? 8 : 4;
  return (start + part) % 12;
}

/** D30 Trimshamsha (character & inner nature — Parashari unequal degrees) */
export function getTrimshamshaRashiIndex(siderealLon: number): number {
  const r = Math.floor(siderealLon / 30) % 12;
  const deg = siderealLon % 30;
  const isOdd = r % 2 === 0; // 0=Mesha(odd)
  if (isOdd) {
    if (deg < 5) return 0;   // Mars -> Mesha
    if (deg < 10) return 10; // Saturn -> Kumbha
    if (deg < 18) return 8;  // Jupiter -> Dhanu
    if (deg < 25) return 2;  // Mercury -> Mithuna
    return 6;                // Venus -> Tula
  }
  if (deg < 5) return 1;     // Venus -> Vrishabha
  if (deg < 12) return 5;    // Mercury -> Kanya
  if (deg < 20) return 11;   // Jupiter -> Meena
  if (deg < 25) return 9;    // Saturn -> Makara
  return 7;                  // Mars -> Vrishchika
}

// ---- Dignity, Combustion (Astamgata) & Baladi Avastha ----
const EXALT_RASHI: Record<string, number> = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7 };
const DEBIL_RASHI: Record<string, number> = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0, Rahu: 7, Ketu: 1 };
const OWN_RASHIS: Record<string, number[]> = {
  Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10], Rahu: [10], Ketu: [7],
};
const MOOLATRIKONA: Record<string, { rashi: number; start: number; end: number }> = {
  Sun: { rashi: 4, start: 0, end: 20 },
  Moon: { rashi: 1, start: 3, end: 30 },
  Mars: { rashi: 0, start: 0, end: 12 },
  Mercury: { rashi: 5, start: 15, end: 20 },
  Jupiter: { rashi: 8, start: 0, end: 10 },
  Venus: { rashi: 6, start: 0, end: 15 },
  Saturn: { rashi: 10, start: 0, end: 20 },
};

// Full 7x7 Naisargika Maitri (1=friend, 0=neutral, -1=enemy)
const NAISARGIKA_MAITRI: Record<string, Record<string, number>> = {
  Sun:     { Sun: 0, Moon: 1, Mars: 1, Mercury: 0, Jupiter: 1, Venus: -1, Saturn: -1 },
  Moon:    { Sun: 1, Moon: 0, Mars: 0, Mercury: 1, Jupiter: 0, Venus: 0, Saturn: 0 },
  Mars:    { Sun: 1, Moon: 1, Mars: 0, Mercury: -1, Jupiter: 1, Venus: 0, Saturn: 0 },
  Mercury: { Sun: 1, Moon: -1, Mars: 0, Mercury: 0, Jupiter: 0, Venus: 1, Saturn: 0 },
  Jupiter: { Sun: 1, Moon: 1, Mars: 1, Mercury: -1, Jupiter: 0, Venus: -1, Saturn: 0 },
  Venus:   { Sun: -1, Moon: -1, Mars: 0, Mercury: 1, Jupiter: 0, Venus: 0, Saturn: 1 },
  Saturn:  { Sun: -1, Moon: -1, Mars: -1, Mercury: 1, Jupiter: 0, Venus: 1, Saturn: 0 },
};

function getGrahaDignity(id: string, rashiIdx: number, degInSign: number): GrahaPosition['dignity'] {
  if (EXALT_RASHI[id] === rashiIdx) return 'Exalted';
  if (DEBIL_RASHI[id] === rashiIdx) return 'Debilitated';
  const mt = MOOLATRIKONA[id];
  if (mt && mt.rashi === rashiIdx && degInSign >= mt.start && degInSign <= mt.end) return 'Moolatrikona';
  if (OWN_RASHIS[id]?.includes(rashiIdx)) return 'Own Sign';
  if (id === 'Rahu' || id === 'Ketu') return 'Neutral';
  const signLord = RASHI_META[rashiIdx].lord;
  const rel = NAISARGIKA_MAITRI[id]?.[signLord] ?? 0;
  if (rel === 1) return 'Friendly';
  if (rel === -1) return 'Enemy';
  return 'Neutral';
}

function getBaladiAvastha(rashiIdx: number, degInSign: number): string {
  const isOdd = rashiIdx % 2 === 0;
  const band = Math.min(4, Math.floor(degInSign / 6));
  const labels = isOdd
    ? ['Bala', 'Kumara', 'Yuva', 'Vriddha', 'Mrta']
    : ['Mrta', 'Vriddha', 'Yuva', 'Kumara', 'Bala'];
  return labels[band];
}

function isGrahaCombust(id: string, siderealLon: number, sunLon: number, isRetro: boolean): boolean {
  if (id === 'Sun' || id === 'Rahu' || id === 'Ketu') return false;
  const sep = Math.abs(wrapSignedDeg(siderealLon - sunLon));
  const orb =
    id === 'Moon' ? 12
    : id === 'Mars' ? 17
    : id === 'Mercury' ? (isRetro ? 12 : 14)
    : id === 'Jupiter' ? 11
    : id === 'Venus' ? (isRetro ? 8 : 10)
    : 15; // Saturn
  return sep <= orb;
}

// ---- Gulika / Mandi & Trisphuta ----
const GULIKA_DAY_OCTANT = [6, 5, 4, 3, 2, 1, 0]; // Sun..Sat Saturn octant (0-based)
const GULIKA_NIGHT_OCTANT = [2, 1, 0, 6, 5, 4, 3]; // Sun..Sat

function computeGulika(
  birthUtc: Date,
  birthDateIso: string,
  location: Location,
  ayanamsa: AyanamsaType,
  lagnaRashiIdx: number
): KundaliChart['gulika'] {
  const rs = getRiseSetForDay(birthDateIso, location);
  const wd = new Date(`${birthDateIso}T12:00:00Z`).getUTCDay();
  const isDay = birthUtc >= rs.sunrise && birthUtc < rs.sunset;
  const gulikaTime = isDay
    ? new Date(rs.sunrise.getTime() + ((rs.sunset.getTime() - rs.sunrise.getTime()) / 8) * GULIKA_DAY_OCTANT[wd])
    : new Date(rs.sunset.getTime() + ((rs.nextSunrise.getTime() - rs.sunset.getTime()) / 8) * GULIKA_NIGHT_OCTANT[wd]);

  const gLon = getAscendantSiderealLon(gulikaTime, location.lat, location.lon, ayanamsa);
  const gRashi = Math.floor(gLon / 30) % 12;
  const gHouse = ((gRashi - lagnaRashiIdx + 12) % 12) + 1;
  return {
    siderealLon: gLon,
    rashiIndex: gRashi,
    rashiName: RASHI_META[gRashi].short,
    house: gHouse,
  };
}

// ---- Classical BPHS Sarvashtakavarga (7 Bhinnashtakavargas -> total 337 bindus) ----
const BAV_TABLES: Record<string, Record<string, number[]>> = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11], Moon: [3, 6, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12], Jupiter: [5, 6, 9, 11], Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Lagna: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11], Jupiter: [1, 4, 7, 8, 10, 11, 12], Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11], Lagna: [3, 6, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11], Moon: [3, 6, 11], Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11], Jupiter: [6, 10, 11, 12], Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11], Lagna: [1, 3, 6, 10, 11],
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12], Moon: [2, 4, 6, 8, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12], Jupiter: [6, 8, 11, 12], Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Lagna: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11], Moon: [2, 5, 7, 9, 11], Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11], Jupiter: [1, 2, 3, 4, 7, 8, 10, 11], Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12], Lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Sun: [8, 11, 12], Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12], Mars: [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11], Jupiter: [5, 8, 9, 10, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11], Lagna: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11], Moon: [3, 6, 11], Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12], Jupiter: [5, 6, 11, 12], Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11], Lagna: [1, 3, 4, 6, 10, 11],
  },
};

export function computeSarvashtakavarga(grahas: GrahaPosition[], lagnaRashiIdx: number): number[] {
  const sav = new Array<number>(12).fill(0);
  const refRashis: Record<string, number> = { Lagna: lagnaRashiIdx };
  for (const g of grahas) {
    if (BAV_TABLES[g.id]) refRashis[g.id] = g.rashiIndex;
  }
  for (const table of Object.values(BAV_TABLES)) {
    for (const [refName, houses] of Object.entries(table)) {
      const base = refRashis[refName];
      for (const h of houses) {
        sav[(base + h - 1) % 12] += 1;
      }
    }
  }
  return sav;
}

// ---- Vimshottari Dasha (Mahadasha -> Antardasha -> Pratyantardasha) ----
function addYearsExact(date: Date, years: number): Date {
  return new Date(date.getTime() + years * 365.2425 * 86400000);
}

function computeVimshottariDashas(birthDateUtc: Date, moonSiderealLon: number): DashaPeriod[] {
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonSiderealLon / nakSpan) % 27;
  const elapsedFraction = (moonSiderealLon % nakSpan) / nakSpan;
  const remainingFraction = 1 - elapsedFraction;

  const startOrderIdx = nakIdx % 9;
  const dashas: DashaPeriod[] = [];
  let cursor = new Date(birthDateUtc.getTime());

  for (let i = 0; i < 9; i++) {
    const entry = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
    const durationYears = i === 0 ? entry.years * remainingFraction : entry.years;
    const end = addYearsExact(cursor, durationYears);

    const antardashas: DashaAntardasha[] = [];
    let adCursor = new Date(cursor.getTime());
    const scale = durationYears / entry.years;
    for (let j = 0; j < 9; j++) {
      const sub = VIMSHOTTARI_ORDER[(startOrderIdx + i + j) % 9];
      const subYears = ((entry.years * sub.years) / 120) * scale;
      const adEnd = addYearsExact(adCursor, subYears);
      antardashas.push({
        lord: sub.lord,
        sanskrit: sub.sanskrit,
        startDate: new Date(adCursor.getTime()),
        endDate: adEnd,
        years: subYears,
      });
      adCursor = adEnd;
    }

    dashas.push({
      lord: entry.lord,
      sanskrit: entry.sanskrit,
      startDate: new Date(cursor.getTime()),
      endDate: end,
      years: durationYears,
      antardashas,
    });
    cursor = end;
  }

  return dashas;
}

/**
 * Computes 3rd-level Pratyantardashas inside any Antardasha period.
 */
export function computePratyantardashas(ad: DashaAntardasha): DashaPratyantar[] {
  const startIdx = VIMSHOTTARI_ORDER.findIndex((o) => o.lord === ad.lord);
  if (startIdx < 0) return [];
  const totalMs = ad.endDate.getTime() - ad.startDate.getTime();
  const list: DashaPratyantar[] = [];
  let cursor = ad.startDate.getTime();
  for (let i = 0; i < 9; i++) {
    const p = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const durMs = totalMs * (p.years / 120);
    const endMs = cursor + durMs;
    list.push({
      lord: p.lord,
      sanskrit: p.sanskrit,
      startDate: new Date(cursor),
      endDate: new Date(endMs),
      days: Math.round(durMs / 86400000),
    });
    cursor = endMs;
  }
  return list;
}

// ---- Phaladipika Ch. 26 Gochara & Vedha Table ----
const VEDHA_MAP: Record<string, Record<number, number>> = {
  Sun:     { 3: 9, 6: 12, 10: 4, 11: 5 },
  Moon:    { 1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 8 },
  Mars:    { 3: 12, 6: 9, 11: 5 },
  Mercury: { 2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12 },
  Jupiter: { 2: 11, 5: 4, 7: 3, 9: 10, 11: 8 },
  Venus:   { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 3, 12: 6 },
  Saturn:  { 3: 12, 6: 9, 11: 5 },
  Rahu:    { 3: 12, 6: 9, 11: 5 },
  Ketu:    { 3: 12, 6: 9, 11: 5 },
};

function isVedhaExempt(pA: string, pB: string): boolean {
  return (
    (pA === 'Sun' && pB === 'Saturn') ||
    (pA === 'Saturn' && pB === 'Sun') ||
    (pA === 'Moon' && pB === 'Mercury') ||
    (pA === 'Mercury' && pB === 'Moon')
  );
}

function computeTransits(
  moonRashiIndex: number,
  ayanamsa: AyanamsaType,
  nodeMode: NodeMode,
  savByRashi: number[],
  now: Date = new Date()
): { transits: TransitHighlight[]; sadeSatiStatus: KundaliChart['sadeSatiStatus'] } {
  const current = getAllGrahaSidereal(now, ayanamsa, nodeMode);
  const houseMap: Record<string, number> = {};
  for (const g of current) {
    const rIdx = Math.floor(g.siderealLon / 30) % 12;
    houseMap[g.id] = ((rIdx - moonRashiIndex + 12) % 12) + 1;
  }

  const saturnHouse = houseMap.Saturn ?? 1;
  let sadeSatiStatus: KundaliChart['sadeSatiStatus'] = {
    active: false,
    phase: 'Inactive',
    note: 'Saturn is currently outside your 12th, 1st, and 2nd Moon houses.',
  };
  if (saturnHouse === 12) {
    sadeSatiStatus = { active: true, phase: 'Rising Phase (1st)', note: 'A period of gentle simplification, discipline, and building stronger long-term habits.' };
  } else if (saturnHouse === 1) {
    sadeSatiStatus = { active: true, phase: 'Peak Phase (2nd)', note: 'Focus on patience, grounded responsibility, health, and steady effort—growth through maturity.' };
  } else if (saturnHouse === 2) {
    sadeSatiStatus = { active: true, phase: 'Setting Phase (3rd)', note: 'Gradual easing as lessons consolidate into durable stability and wisdom.' };
  }

  const keyPlanets = ['Jupiter', 'Saturn', 'Rahu', 'Ketu', 'Mars', 'Sun', 'Moon'];
  const transits: TransitHighlight[] = keyPlanets.map((pid) => {
    const raw = current.find((g) => g.id === pid)!;
    const rIdx = Math.floor(raw.siderealLon / 30) % 12;
    const house = houseMap[pid];
    const savBindus = savByRashi[rIdx];
    const vedhaHouse = VEDHA_MAP[pid]?.[house];

    let status: TransitHighlight['status'] = 'neutral';
    let note = `Transiting house ${house} from your Natal Moon.`;
    let vedhaBlocked = false;
    let vedhaBy: string | undefined;

    if (vedhaHouse !== undefined) {
      status = 'favorable';
      const blocker = current.find(
        (other) => other.id !== pid && houseMap[other.id] === vedhaHouse && !isVedhaExempt(pid, other.id)
      );
      if (blocker) {
        vedhaBlocked = true;
        vedhaBy = blocker.id;
        status = 'neutral';
        note = `Favorable house ${house} from Moon, but Vedha obstruction from ${blocker.id} in house ${vedhaHouse}.`;
      } else {
        note = `Unobstructed favorable transit in house ${house} from Moon (Vedha house ${vedhaHouse} clear).`;
      }
    } else if (pid === 'Saturn' && [1, 4, 8, 12].includes(house)) {
      status = 'caution';
      note = `Mindful Saturn transit (house ${house})—focus on patience and steady routines.`;
    } else if (pid === 'Moon' && [4, 8, 12].includes(house)) {
      status = 'caution';
      note = `Sensitive Moon phase (house ${house})—keep today calm and uncluttered.`;
    }

    return {
      planet: pid,
      sanskrit: GRAHA_SANSKRIT[pid],
      transitRashi: RASHI_META[rIdx].short,
      houseFromMoon: house,
      status,
      note,
      vedhaBlocked,
      vedhaBy,
      savBindus,
    };
  });

  return { transits, sadeSatiStatus };
}

export function computeKundali(
  birthDateIso: string,
  birthTimeHHMM: string,
  location: Location,
  ayanamsa: AyanamsaType = 'lahiri',
  nodeMode: NodeMode = 'mean'
): KundaliChart {
  const birthUtc = localDateTimeToUtc(birthDateIso, birthTimeHHMM, location.ianaTimezone);
  const ayanamsaDeg = getAyanamsaDeg(birthUtc, ayanamsa);
  const lagnaLon = getAscendantSiderealLon(birthUtc, location.lat, location.lon, ayanamsa);
  const lagnaRashiIdx = Math.floor(lagnaLon / 30) % 12;
  const nakSpan = 360 / 27;
  const lagnaNakIdx = Math.floor(lagnaLon / nakSpan) % 27;
  const lagnaPada = Math.floor((lagnaLon % nakSpan) / (nakSpan / 4)) + 1;
  const lagnaD3 = getDrekkanaRashiIndex(lagnaLon);
  const lagnaD9 = getNavamshaRashiIndex(lagnaLon);
  const lagnaD20 = getVimshamshaRashiIndex(lagnaLon);
  const lagnaD30 = getTrimshamshaRashiIndex(lagnaLon);

  const rawGrahas = getAllGrahaSidereal(birthUtc, ayanamsa, nodeMode);
  const sunLon = rawGrahas.find((g) => g.id === 'Sun')!.siderealLon;

  const grahas: GrahaPosition[] = rawGrahas.map((g) => {
    const rIdx = Math.floor(g.siderealLon / 30) % 12;
    const degInSign = g.siderealLon % 30;
    const nIdx = Math.floor(g.siderealLon / nakSpan) % 27;
    const pada = Math.floor((g.siderealLon % nakSpan) / (nakSpan / 4)) + 1;
    const house = ((rIdx - lagnaRashiIdx + 12) % 12) + 1;
    const d3Idx = getDrekkanaRashiIndex(g.siderealLon);
    const d9Idx = getNavamshaRashiIndex(g.siderealLon);
    const d20Idx = getVimshamshaRashiIndex(g.siderealLon);
    const d30Idx = getTrimshamshaRashiIndex(g.siderealLon);
    return {
      id: g.id,
      name: g.id,
      short: GRAHA_SHORT[g.id],
      sanskrit: GRAHA_SANSKRIT[g.id],
      siderealLon: g.siderealLon,
      rashiIndex: rIdx,
      rashiName: RASHI_META[rIdx].short,
      degreeInSign: degInSign,
      nakshatraIndex: nIdx,
      nakshatraName: NAKSHATRA_META[nIdx].name,
      pada,
      house,
      isRetrograde: g.isRetrograde,
      dignity: getGrahaDignity(g.id, rIdx, degInSign),
      isVargottama: rIdx === d9Idx,
      isCombust: isGrahaCombust(g.id, g.siderealLon, sunLon, g.isRetrograde),
      avastha: getBaladiAvastha(rIdx, degInSign),
      d3RashiIndex: d3Idx,
      d3RashiName: RASHI_META[d3Idx].short,
      d9RashiIndex: d9Idx,
      d9RashiName: RASHI_META[d9Idx].short,
      d20RashiIndex: d20Idx,
      d20RashiName: RASHI_META[d20Idx].short,
      d30RashiIndex: d30Idx,
      d30RashiName: RASHI_META[d30Idx].short,
    };
  });

  const moon = grahas.find((g) => g.id === 'Moon')!;
  const gulika = computeGulika(birthUtc, birthDateIso, location, ayanamsa, lagnaRashiIdx);
  const trisphutaLon = normalizeDeg(lagnaLon + moon.siderealLon + gulika.siderealLon);
  const trisphutaRashi = Math.floor(trisphutaLon / 30) % 12;

  const savByRashi = computeSarvashtakavarga(grahas, lagnaRashiIdx);
  const dashas = computeVimshottariDashas(birthUtc, moon.siderealLon);
  const { transits, sadeSatiStatus } = computeTransits(moon.rashiIndex, ayanamsa, nodeMode, savByRashi);

  return {
    birthDateIso,
    birthTime: birthTimeHHMM,
    location,
    ayanamsa,
    nodeMode,
    ayanamsaDeg,
    lagna: {
      siderealLon: lagnaLon,
      rashiIndex: lagnaRashiIdx,
      rashiName: RASHI_META[lagnaRashiIdx].short,
      sanskrit: RASHI_META[lagnaRashiIdx].sanskrit,
      degreeInSign: lagnaLon % 30,
      nakshatraName: NAKSHATRA_META[lagnaNakIdx].name,
      pada: lagnaPada,
      d3RashiIndex: lagnaD3,
      d3RashiName: RASHI_META[lagnaD3].short,
      d9RashiIndex: lagnaD9,
      d9RashiName: RASHI_META[lagnaD9].short,
      d20RashiIndex: lagnaD20,
      d20RashiName: RASHI_META[lagnaD20].short,
      d30RashiIndex: lagnaD30,
      d30RashiName: RASHI_META[lagnaD30].short,
    },
    gulika,
    trisphuta: {
      siderealLon: trisphutaLon,
      rashiIndex: trisphutaRashi,
      rashiName: RASHI_META[trisphutaRashi].short,
    },
    savByRashi,
    moonRashiIndex: moon.rashiIndex,
    moonRashiName: moon.rashiName,
    janmaNakshatraIndex: moon.nakshatraIndex,
    janmaNakshatraName: moon.nakshatraName,
    janmaPada: moon.pada,
    grahas,
    dashas,
    sadeSatiStatus,
    transits,
  };
}

/** Convenience helper for casting a live Prashna (Horary Moment) chart right now. */
export function computePrashnaNow(
  location: Location,
  now: Date = new Date(),
  arudhaNumber1to12?: number,
  nodeMode: NodeMode = 'mean'
): { chart: KundaliChart; arudhaRashiIndex?: number; arudhaRashiName?: string } {
  const dateKey = getDateKeyInTimezone(now, location.ianaTimezone);
  const hhmm = new Intl.DateTimeFormat('en-GB', {
    timeZone: location.ianaTimezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
  const chart = computeKundali(dateKey, hhmm, location, 'lahiri', nodeMode);
  if (arudhaNumber1to12 && arudhaNumber1to12 >= 1 && arudhaNumber1to12 <= 12) {
    const idx = (arudhaNumber1to12 - 1) % 12;
    return { chart, arudhaRashiIndex: idx, arudhaRashiName: RASHI_META[idx].short };
  }
  return { chart };
}

// ---- Exact Classical Ashtakoota 36-Guna Matrices + Parihara Cancellations ----
const VARNA_BY_RASHI = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3]; // 3=Brahmin,2=Kshatriya,1=Vaishya,0=Shudra
const VARNA_LABELS = ['Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'];

// 5x5 Vashya matrix (0=Chatushpada, 1=Dwipada, 2=Jalachara, 3=Vanachara, 4=Keeta)
const VASHYA_KEYS = ['Chatushpada', 'Dwipada', 'Jalachara', 'Vanachara', 'Keeta'] as const;
const VASHYA_BY_RASHI_KEY = [
  'Chatushpada', 'Chatushpada', 'Dwipada', 'Jalachara', 'Vanachara', 'Dwipada',
  'Dwipada', 'Keeta', 'Chatushpada', 'Jalachara', 'Dwipada', 'Jalachara',
];
const VASHYA_MATRIX: number[][] = [
  [2, 1, 1, 0, 1], // Chatushpada
  [1, 2, 0.5, 0, 1], // Dwipada
  [1, 0.5, 2, 1, 1], // Jalachara
  [0, 0, 1, 2, 0], // Vanachara
  [1, 1, 1, 0, 2], // Keeta
];

// Exact 14x14 Yoni matrix (Muhurta Chintamani)
const YONI_ORDER = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'] as const;
const YONI_MATRIX: number[][] = [
  // Ho El Sh Se Do Ca Ra Co Bu Ti De Mo Mg Li
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1], // Horse
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], // Elephant
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1], // Sheep
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], // Serpent
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], // Dog
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1], // Cat
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], // Rat
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], // Cow
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1], // Buffalo
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], // Tiger
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], // Deer
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2], // Monkey
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], // Mongoose
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4], // Lion
];

function scoreYoni(yA: string, yB: string): number {
  const iA = YONI_ORDER.indexOf(yA as typeof YONI_ORDER[number]);
  const iB = YONI_ORDER.indexOf(yB as typeof YONI_ORDER[number]);
  if (iA < 0 || iB < 0) return 2;
  return YONI_MATRIX[iA][iB];
}

// Classical 7x7 Graha Maitri score from Naisargika Maitri table
function lordRelationScore(aLord: string, bLord: string): number {
  if (aLord === bLord) return 5;
  const ab = NAISARGIKA_MAITRI[aLord]?.[bLord] ?? 0;
  const ba = NAISARGIKA_MAITRI[bLord]?.[aLord] ?? 0;
  if (ab === 1 && ba === 1) return 5;     // Friend - Friend
  if ((ab === 1 && ba === 0) || (ab === 0 && ba === 1)) return 4; // Friend - Neutral
  if (ab === 0 && ba === 0) return 3;     // Neutral - Neutral
  if ((ab === 1 && ba === -1) || (ab === -1 && ba === 1)) return 1; // Friend - Enemy
  if ((ab === 0 && ba === -1) || (ab === -1 && ba === 0)) return 0.5; // Neutral - Enemy
  return 0;                               // Enemy - Enemy
}

/**
 * Exact classical 36-Guna Ashtakoota Kundali Milan (14x14 Yoni, 5x5 Vashya,
 * 7x7 Naisargika Maitri, plus Nadi & Bhakoot Parihara cancellations).
 */
export function computeAshtakoota(
  a: { moonRashiIndex: number; nakshatraIndex: number; pada?: number },
  b: { moonRashiIndex: number; nakshatraIndex: number; pada?: number }
): MatchmakingResult {
  const nA = NAKSHATRA_META[a.nakshatraIndex];
  const nB = NAKSHATRA_META[b.nakshatraIndex];
  const rA = RASHI_META[a.moonRashiIndex];
  const rB = RASHI_META[b.moonRashiIndex];

  // 1. Varna (max 1)
  const vA = VARNA_BY_RASHI[a.moonRashiIndex];
  const vB = VARNA_BY_RASHI[b.moonRashiIndex];
  const varnaPts = vA >= vB ? 1 : 0;

  // 2. Vashya (max 2) — exact 5x5 matrix
  const vsA = VASHYA_BY_RASHI_KEY[a.moonRashiIndex];
  const vsB = VASHYA_BY_RASHI_KEY[b.moonRashiIndex];
  const vashyaPts = VASHYA_MATRIX[VASHYA_KEYS.indexOf(vsA as typeof VASHYA_KEYS[number])][VASHYA_KEYS.indexOf(vsB as typeof VASHYA_KEYS[number])];

  // 3. Tara (max 3)
  const t1 = ((b.nakshatraIndex - a.nakshatraIndex + 27) % 27) % 9;
  const t2 = ((a.nakshatraIndex - b.nakshatraIndex + 27) % 27) % 9;
  const badTaras = [2, 4, 6]; // Vipat, Pratyak, Naidhana
  let taraPts = 3;
  if (badTaras.includes(t1) && badTaras.includes(t2)) taraPts = 0;
  else if (badTaras.includes(t1) || badTaras.includes(t2)) taraPts = 1.5;

  // 4. Yoni (max 4) — exact 14x14 matrix
  const yoniPts = scoreYoni(nA.yoni, nB.yoni);

  // 5. Graha Maitri (max 5) — exact 7x7 Naisargika Maitri
  const maitriPts = lordRelationScore(rA.lord, rB.lord);

  // 6. Gana (max 6)
  let ganaPts = 6;
  if (nA.gan !== nB.gan) {
    if ((nA.gan === 'Deva' && nB.gan === 'Manushya') || (nA.gan === 'Manushya' && nB.gan === 'Deva')) ganaPts = 5;
    else if (nA.gan === 'Rakshasa' && nB.gan === 'Deva') ganaPts = 0;
    else if (nA.gan === 'Deva' && nB.gan === 'Rakshasa') ganaPts = 1;
    else ganaPts = 0;
  }

  // 7. Bhakoot (max 7) with Parihara cancellations
  const dist = ((b.moonRashiIndex - a.moonRashiIndex + 12) % 12) + 1;
  const challengingBhakoot = [2, 12, 6, 8, 5, 9].includes(dist);
  const cancellations: string[] = [];
  let bhakootPts = challengingBhakoot ? 0 : 7;
  if (challengingBhakoot && (rA.lord === rB.lord || maitriPts >= 5)) {
    bhakootPts = 7;
    cancellations.push(
      `Bhakoot Dosha cancelled (Parihara): Moon sign lords (${rA.lord}/${rB.lord}) are the same or mutual friends.`
    );
  }

  // 8. Nadi (max 8) with Parihara cancellations
  let nadiPts = nA.nadi !== nB.nadi ? 8 : 0;
  if (nA.nadi === nB.nadi) {
    if (a.moonRashiIndex === b.moonRashiIndex && a.nakshatraIndex !== b.nakshatraIndex) {
      nadiPts = 8;
      cancellations.push('Nadi Dosha cancelled: same Moon Rashi with different Nakshatras.');
    } else if (
      a.nakshatraIndex === b.nakshatraIndex &&
      a.pada &&
      b.pada &&
      a.pada !== b.pada
    ) {
      nadiPts = 8;
      cancellations.push('Nadi Dosha cancelled: same Nakshatra with different Padas.');
    } else if (
      a.nakshatraIndex === b.nakshatraIndex &&
      a.moonRashiIndex !== b.moonRashiIndex
    ) {
      nadiPts = 8;
      cancellations.push('Nadi Dosha cancelled: same Nakshatra in different Moon Rashis.');
    }
  }

  const kootas: KootaScore[] = [
    { name: 'Varna', sanskrit: 'वर्ण', maxPoints: 1, points: varnaPts, aValue: VARNA_LABELS[vA], bValue: VARNA_LABELS[vB], note: 'Alignment of core temperament and values.' },
    { name: 'Vashya', sanskrit: 'वश्य', maxPoints: 2, points: vashyaPts, aValue: vsA, bValue: vsB, note: 'Natural rapport via classical 5×5 Vashya matrix.' },
    { name: 'Tara', sanskrit: 'तारा', maxPoints: 3, points: taraPts, aValue: nA.name, bValue: nB.name, note: 'Shared rhythm of timing and mutual wellbeing.' },
    { name: 'Yoni', sanskrit: 'योनि', maxPoints: 4, points: yoniPts, aValue: nA.yoni, bValue: nB.yoni, note: 'Instinctive affinity via classical 14×14 Yoni matrix.' },
    { name: 'Graha Maitri', sanskrit: 'ग्रह मैत्री', maxPoints: 5, points: maitriPts, aValue: rA.lord, bValue: rB.lord, note: 'Friendship between Moon lords (7×7 Naisargika Maitri).' },
    { name: 'Gana', sanskrit: 'गण', maxPoints: 6, points: ganaPts, aValue: nA.gan, bValue: nB.gan, note: 'Compatibility of lifestyle outlook and social nature.' },
    { name: 'Bhakoot', sanskrit: 'भकूट', maxPoints: 7, points: bhakootPts, aValue: rA.short, bValue: rB.short, note: 'Emotional flow and prosperity (with lordship Parihara).' },
    { name: 'Nadi', sanskrit: 'नाड़ी', maxPoints: 8, points: nadiPts, aValue: nA.nadi, bValue: nB.nadi, note: 'Vital constitution balance (with classical Parihara rules).' },
  ];

  const totalScore = Math.round(kootas.reduce((acc, k) => acc + k.points, 0) * 10) / 10;
  let verdict = 'Thoughtful Match';
  let summary = 'Every partnership thrives on communication, kindness, and shared values. Review individual kootas alongside full birth charts.';
  if (totalScore >= 28) {
    verdict = 'Excellent Harmony';
    summary = 'Strong traditional alignment across emotional, mental, and lifestyle dimensions.';
  } else if (totalScore >= 21) {
    verdict = 'Very Good Match';
    summary = 'Solid foundational compatibility with healthy balance across most Ashtakoota pillars.';
  } else if (totalScore >= 18) {
    verdict = 'Balanced / Acceptable';
    summary = 'Meets traditional baseline threshold; deeper chart strengths can offset lower individual kootas.';
  }

  return {
    totalScore,
    maxScore: 36,
    verdict,
    summary,
    cancellations,
    scopeNote:
      'Ashtakoota (36-Guna) reflects Moon-to-Moon rapport only (~20% of marriage analysis). Complete evaluation also inspects Lagna, 7th house/lord, Venus, Jupiter, Kuja Dosha with cancellations, and active Dashas.',
    kootas,
  };
}
