import { getAscendantSiderealLon, getAyanamsaDeg } from './ayanamsa';
import {
  GRAHA_SANSKRIT,
  GRAHA_SHORT,
  NAKSHATRA_META,
  RASHI_META,
  VIMSHOTTARI_ORDER,
} from './constants';
import { getAllGrahaSidereal, localDateTimeToUtc } from './ephemeris';
import type {
  AyanamsaType,
  DashaAntardasha,
  DashaPeriod,
  GrahaPosition,
  KootaScore,
  KundaliChart,
  Location,
  MatchmakingResult,
  TransitHighlight,
} from './types';

/**
 * Standard D9 Navamsha Rashi index from sidereal longitude (each 3°20' = 30/9°).
 */
export function getNavamshaRashiIndex(siderealLon: number): number {
  const rashiIdx = Math.floor(siderealLon / 30) % 12;
  const degInSign = siderealLon % 30;
  const part = Math.floor(degInSign / (30 / 9)); // 0..8
  // Movable(0,3,6,9)->start own; Fixed(1,4,7,10)->start 9th; Dual(2,5,8,11)->start 5th
  // Equivalent element rule: Fire->Mesha(0), Earth->Makara(9), Air->Tula(6), Water->Karka(3)
  const elemStart = [0, 9, 6, 3][rashiIdx % 4];
  return (elemStart + part) % 12;
}

function addYearsExact(date: Date, years: number): Date {
  return new Date(date.getTime() + years * 365.2425 * 86400000);
}

function computeVimshottariDashas(birthDateUtc: Date, moonSiderealLon: number): DashaPeriod[] {
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonSiderealLon / nakSpan) % 27;
  const elapsedFraction = (moonSiderealLon % nakSpan) / nakSpan;
  const remainingFraction = 1 - elapsedFraction;

  // Map Nakshatra index mod 9 directly to VIMSHOTTARI_ORDER (0=Ashwini->Ketu)
  const startOrderIdx = nakIdx % 9;
  const dashas: DashaPeriod[] = [];
  let cursor = new Date(birthDateUtc.getTime());

  for (let i = 0; i < 9; i++) {
    const entry = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
    const durationYears = i === 0 ? entry.years * remainingFraction : entry.years;
    const end = addYearsExact(cursor, durationYears);

    // Compute Antardashas inside this Mahadasha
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

function computeTransits(
  moonRashiIndex: number,
  ayanamsa: AyanamsaType,
  now: Date = new Date()
): { transits: TransitHighlight[]; sadeSatiStatus: KundaliChart['sadeSatiStatus'] } {
  const current = getAllGrahaSidereal(now, ayanamsa);
  const keyPlanets = ['Jupiter', 'Saturn', 'Rahu', 'Ketu', 'Mars', 'Sun', 'Moon'];

  const saturn = current.find((g) => g.id === 'Saturn');
  const saturnHouse = saturn
    ? ((Math.floor(saturn.siderealLon / 30) - moonRashiIndex + 12) % 12) + 1
    : 1;

  let sadeSatiStatus: KundaliChart['sadeSatiStatus'] = {
    active: false,
    phase: 'Inactive',
    note: 'Saturn is currently outside your 12th, 1st, and 2nd Moon houses.',
  };
  if (saturnHouse === 12) {
    sadeSatiStatus = {
      active: true,
      phase: 'Rising Phase (1st)',
      note: 'A period of gentle simplification, discipline, and building stronger long-term habits.',
    };
  } else if (saturnHouse === 1) {
    sadeSatiStatus = {
      active: true,
      phase: 'Peak Phase (2nd)',
      note: 'Focus on patience, grounded responsibility, health, and steady effort—growth through maturity.',
    };
  } else if (saturnHouse === 2) {
    sadeSatiStatus = {
      active: true,
      phase: 'Setting Phase (3rd)',
      note: 'Gradual easing as lessons consolidate into durable stability and wisdom.',
    };
  }

  const transits: TransitHighlight[] = keyPlanets.map((pid) => {
    const raw = current.find((g) => g.id === pid)!;
    const rIdx = Math.floor(raw.siderealLon / 30) % 12;
    const house = ((rIdx - moonRashiIndex + 12) % 12) + 1;
    let status: TransitHighlight['status'] = 'neutral';
    let note = `Transiting house ${house} from your Natal Moon.`;

    if (pid === 'Jupiter') {
      if ([2, 5, 7, 9, 11].includes(house)) {
        status = 'favorable';
        note = `Supportive Jupiter transit (house ${house}) favoring growth, guidance, and expansion.`;
      } else {
        note = `Reflective Jupiter transit (house ${house}) encouraging inner wisdom and preparation.`;
      }
    } else if (pid === 'Saturn') {
      if ([3, 6, 11].includes(house)) {
        status = 'favorable';
        note = `Constructive Saturn transit (house ${house}) rewarding steady perseverance.`;
      } else if ([1, 4, 8, 12].includes(house)) {
        status = 'caution';
        note = `Mindful Saturn transit (house ${house})—focus on patience and steady routines.`;
      }
    } else if (pid === 'Moon') {
      if ([1, 3, 6, 7, 10, 11].includes(house)) {
        status = 'favorable';
        note = `Current Moon supports clarity and comfort (house ${house}).`;
      } else if ([4, 8, 12].includes(house)) {
        status = 'caution';
        note = `Sensitive Moon phase (house ${house})—keep today calm and uncluttered.`;
      }
    }

    return {
      planet: pid,
      sanskrit: GRAHA_SANSKRIT[pid],
      transitRashi: RASHI_META[rIdx].short,
      houseFromMoon: house,
      status,
      note,
    };
  });

  return { transits, sadeSatiStatus };
}

export function computeKundali(
  birthDateIso: string,
  birthTimeHHMM: string,
  location: Location,
  ayanamsa: AyanamsaType = 'lahiri'
): KundaliChart {
  const birthUtc = localDateTimeToUtc(birthDateIso, birthTimeHHMM, location.ianaTimezone);
  const ayanamsaDeg = getAyanamsaDeg(birthUtc, ayanamsa);
  const lagnaLon = getAscendantSiderealLon(birthUtc, location.lat, location.lon, ayanamsa);
  const lagnaRashiIdx = Math.floor(lagnaLon / 30) % 12;
  const nakSpan = 360 / 27;
  const lagnaNakIdx = Math.floor(lagnaLon / nakSpan) % 27;
  const lagnaPada = Math.floor((lagnaLon % nakSpan) / (nakSpan / 4)) + 1;
  const lagnaD9Idx = getNavamshaRashiIndex(lagnaLon);

  const rawGrahas = getAllGrahaSidereal(birthUtc, ayanamsa);
  const grahas: GrahaPosition[] = rawGrahas.map((g) => {
    const rIdx = Math.floor(g.siderealLon / 30) % 12;
    const nIdx = Math.floor(g.siderealLon / nakSpan) % 27;
    const pada = Math.floor((g.siderealLon % nakSpan) / (nakSpan / 4)) + 1;
    const house = ((rIdx - lagnaRashiIdx + 12) % 12) + 1;
    const d9Idx = getNavamshaRashiIndex(g.siderealLon);
    return {
      id: g.id,
      name: g.id,
      short: GRAHA_SHORT[g.id],
      sanskrit: GRAHA_SANSKRIT[g.id],
      siderealLon: g.siderealLon,
      rashiIndex: rIdx,
      rashiName: RASHI_META[rIdx].short,
      degreeInSign: g.siderealLon % 30,
      nakshatraIndex: nIdx,
      nakshatraName: NAKSHATRA_META[nIdx].name,
      pada,
      house,
      isRetrograde: g.isRetrograde,
      d9RashiIndex: d9Idx,
      d9RashiName: RASHI_META[d9Idx].short,
    };
  });

  const moon = grahas.find((g) => g.id === 'Moon')!;
  const dashas = computeVimshottariDashas(birthUtc, moon.siderealLon);
  const { transits, sadeSatiStatus } = computeTransits(moon.rashiIndex, ayanamsa);

  return {
    birthDateIso,
    birthTime: birthTimeHHMM,
    location,
    ayanamsa,
    ayanamsaDeg,
    lagna: {
      siderealLon: lagnaLon,
      rashiIndex: lagnaRashiIdx,
      rashiName: RASHI_META[lagnaRashiIdx].short,
      sanskrit: RASHI_META[lagnaRashiIdx].sanskrit,
      degreeInSign: lagnaLon % 30,
      nakshatraName: NAKSHATRA_META[lagnaNakIdx].name,
      pada: lagnaPada,
      d9RashiIndex: lagnaD9Idx,
      d9RashiName: RASHI_META[lagnaD9Idx].short,
    },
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

// ---- Ashtakoota 36-Guna Matchmaking (balanced, non-fear-based) ----
const VARNA_BY_RASHI = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3]; // 3=Brahmin,2=Kshatriya,1=Vaishya,0=Shudra
const VARNA_LABELS = ['Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'];

const VASHYA_BY_RASHI = ['Chatushpada', 'Chatushpada', 'Dwipada', 'Jalachara', 'Vanachara', 'Dwipada', 'Dwipada', 'Keeta', 'Chatushpada', 'Jalachara', 'Dwipada', 'Jalachara'];

const RASHI_LORD_FRIENDSHIP: Record<string, string[]> = {
  Sun: ['Moon', 'Mars', 'Jupiter'],
  Moon: ['Sun', 'Mercury'],
  Mars: ['Sun', 'Moon', 'Jupiter'],
  Mercury: ['Sun', 'Venus'],
  Jupiter: ['Sun', 'Moon', 'Mars'],
  Venus: ['Mercury', 'Saturn'],
  Saturn: ['Mercury', 'Venus'],
};

function lordRelationScore(aLord: string, bLord: string): number {
  if (aLord === bLord) return 5;
  const aF = RASHI_LORD_FRIENDSHIP[aLord]?.includes(bLord);
  const bF = RASHI_LORD_FRIENDSHIP[bLord]?.includes(aLord);
  if (aF && bF) return 5;
  if (aF || bF) return 4;
  return 2.5;
}

/**
 * Full 36-Guna Ashtakoota Kundali Milan between two Moon Rashis & Nakshatras.
 */
export function computeAshtakoota(
  a: { moonRashiIndex: number; nakshatraIndex: number },
  b: { moonRashiIndex: number; nakshatraIndex: number }
): MatchmakingResult {
  const nA = NAKSHATRA_META[a.nakshatraIndex];
  const nB = NAKSHATRA_META[b.nakshatraIndex];
  const rA = RASHI_META[a.moonRashiIndex];
  const rB = RASHI_META[b.moonRashiIndex];

  // 1. Varna (max 1)
  const vA = VARNA_BY_RASHI[a.moonRashiIndex];
  const vB = VARNA_BY_RASHI[b.moonRashiIndex];
  const varnaPts = vA >= vB ? 1 : 0;

  // 2. Vashya (max 2)
  const vsA = VASHYA_BY_RASHI[a.moonRashiIndex];
  const vsB = VASHYA_BY_RASHI[b.moonRashiIndex];
  const vashyaPts = vsA === vsB ? 2 : 1;

  // 3. Tara (max 3)
  const t1 = ((b.nakshatraIndex - a.nakshatraIndex + 27) % 27) % 9;
  const t2 = ((a.nakshatraIndex - b.nakshatraIndex + 27) % 27) % 9;
  const badTaras = [2, 4, 6]; // Vipat, Pratyak, Naidhana
  let taraPts = 3;
  if (badTaras.includes(t1) && badTaras.includes(t2)) taraPts = 0;
  else if (badTaras.includes(t1) || badTaras.includes(t2)) taraPts = 1.5;

  // 4. Yoni (max 4)
  const yoniPts = nA.yoni === nB.yoni ? 4 : 2.5;

  // 5. Graha Maitri (max 5)
  const maitriPts = lordRelationScore(rA.lord, rB.lord);

  // 6. Gana (max 6)
  let ganaPts = 6;
  if (nA.gan !== nB.gan) {
    if ((nA.gan === 'Deva' && nB.gan === 'Manushya') || (nA.gan === 'Manushya' && nB.gan === 'Deva')) ganaPts = 5;
    else if (nA.gan === 'Rakshasa' && nB.gan === 'Deva') ganaPts = 1;
    else ganaPts = 2;
  }

  // 7. Bhakoot (max 7)
  const dist = ((b.moonRashiIndex - a.moonRashiIndex + 12) % 12) + 1;
  const challengingBhakoot = [2, 12, 6, 8, 5, 9].includes(dist);
  const bhakootPts = challengingBhakoot ? 0 : 7;

  // 8. Nadi (max 8)
  const nadiPts = nA.nadi !== nB.nadi ? 8 : 0;

  const kootas: KootaScore[] = [
    { name: 'Varna', sanskrit: 'वर्ण', maxPoints: 1, points: varnaPts, aValue: VARNA_LABELS[vA], bValue: VARNA_LABELS[vB], note: 'Alignment of core temperament and values.' },
    { name: 'Vashya', sanskrit: 'वश्य', maxPoints: 2, points: vashyaPts, aValue: vsA, bValue: vsB, note: 'Natural rapport and mutual warmth.' },
    { name: 'Tara', sanskrit: 'तारा', maxPoints: 3, points: taraPts, aValue: nA.name, bValue: nB.name, note: 'Shared rhythm of timing and mutual wellbeing.' },
    { name: 'Yoni', sanskrit: 'योनि', maxPoints: 4, points: yoniPts, aValue: nA.yoni, bValue: nB.yoni, note: 'Physical affinity and instinctive comfort.' },
    { name: 'Graha Maitri', sanskrit: 'ग्रह मैत्री', maxPoints: 5, points: maitriPts, aValue: rA.lord, bValue: rB.lord, note: 'Friendship between Moon sign lords—mental harmony.' },
    { name: 'Gana', sanskrit: 'गण', maxPoints: 6, points: ganaPts, aValue: nA.gan, bValue: nB.gan, note: 'Compatibility of lifestyle outlook and social nature.' },
    { name: 'Bhakoot', sanskrit: 'भकूट', maxPoints: 7, points: bhakootPts, aValue: rA.short, bValue: rB.short, note: 'Long-term emotional flow and family prosperity.' },
    { name: 'Nadi', sanskrit: 'नाड़ी', maxPoints: 8, points: nadiPts, aValue: nA.nadi, bValue: nB.nadi, note: 'Vital constitution balance (many exceptions apply).' },
  ];

  const totalScore = Math.round(kootas.reduce((acc, k) => acc + k.points, 0) * 10) / 10;
  let verdict = 'Thoughtful Match';
  let summary = 'Every partnership thrives on communication, kindness, and shared values. Review individual kootas calmly alongside full birth charts.';
  if (totalScore >= 28) {
    verdict = 'Excellent Harmony';
    summary = 'Strong traditional alignment across emotional, mental, and lifestyle dimensions.';
  } else if (totalScore >= 21) {
    verdict = 'Very Good Match';
    summary = 'Solid foundational compatibility with healthy balance across most Ashtakoota pillars.';
  } else if (totalScore >= 18) {
    verdict = 'Balanced / Acceptable';
    summary = 'Meets traditional baseline threshold; deeper chart strengths can offset specific lower kootas.';
  }

  return { totalScore, maxScore: 36, verdict, summary, kootas };
}
