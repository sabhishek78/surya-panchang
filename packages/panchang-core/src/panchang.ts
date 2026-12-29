import { getAyanamsaDeg, normalizeDeg } from './ayanamsa';
import {
  KARANA_META,
  LUNAR_MONTHS,
  NAKSHATRA_META,
  RASHI_META,
  RITU_META,
  SAMVATSARA_NAMES,
  TITHI_NAMES,
  VARA_META,
  YOGA_NAMES,
} from './constants';
import {
  addDaysToDateKey,
  findAngleCrossing,
  findNewMoon,
  getMoonInfo,
  getMoonSiderealLon,
  getRiseSetForDay,
  getSunSiderealLon,
  getTithiAngle,
  getWeekdayForDateKey,
  getYogaAngle,
  localDateTimeToUtc,
} from './ephemeris';
import { computeChoghadiya, computeHoras, computeMuhuratWindows } from './timings';
import type {
  AyanamsaType,
  DEFAULT_PANCHANG_OPTIONS,
  LunarMonthInfo,
  PanchangDay,
  PanchangOptions,
  SpecialYoga,
  TimedElement,
} from './types';
import { DEFAULT_PANCHANG_OPTIONS as DEFAULTS } from './types';

// Reference to satisfy unused type check cleanly
void (undefined as unknown as typeof DEFAULT_PANCHANG_OPTIONS);

function karanaIndexFromHalfTithi(halfIdx: number): number {
  const h = ((halfIdx % 60) + 60) % 60;
  if (h === 0) return 10; // Kimstughna
  if (h === 57) return 7; // Shakuni
  if (h === 58) return 8; // Chatushpada
  if (h === 59) return 9; // Naga
  return (h - 1) % 7; // Bava..Vishti
}

function isNextCivilDay(ref: Date, target: Date, timeZone: string): boolean {
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  return fmt.format(ref) !== fmt.format(target);
}

export function computeTithiAt(refDate: Date, timeZone: string): { current: TimedElement; next: TimedElement } {
  const angle = getTithiAngle(refDate);
  const idx = Math.floor(angle / 12) % 30;
  const startTarget = normalizeDeg(idx * 12);
  const endTarget = normalizeDeg((idx + 1) * 12);

  const startTime = findAngleCrossing(getTithiAngle, startTarget, 'backward', refDate, 30, 30);
  const endTime = findAngleCrossing(getTithiAngle, endTarget, 'forward', refDate, 30, 30);
  const nextIdx = (idx + 1) % 30;
  const nextEnd = findAngleCrossing(getTithiAngle, normalizeDeg((nextIdx + 1) * 12), 'forward', endTime, 30, 30);

  const meta = TITHI_NAMES[idx];
  const nmeta = TITHI_NAMES[nextIdx];
  return {
    current: {
      index: idx,
      number: (idx % 15) + 1,
      name: meta.name,
      sanskrit: meta.sanskrit,
      deityOrLord: meta.deity,
      meaning: meta.meaning,
      startTime,
      endTime,
      isNextDayEnd: isNextCivilDay(refDate, endTime, timeZone),
      extra: { paksha: idx < 15 ? 'Shukla' : 'Krishna' },
    },
    next: {
      index: nextIdx,
      number: (nextIdx % 15) + 1,
      name: nmeta.name,
      sanskrit: nmeta.sanskrit,
      deityOrLord: nmeta.deity,
      meaning: nmeta.meaning,
      startTime: endTime,
      endTime: nextEnd,
      isNextDayEnd: isNextCivilDay(refDate, nextEnd, timeZone),
      extra: { paksha: nextIdx < 15 ? 'Shukla' : 'Krishna' },
    },
  };
}

export function computeNakshatraAt(
  refDate: Date,
  ayanamsa: AyanamsaType,
  timeZone: string
): { current: TimedElement; next: TimedElement } {
  const span = 360 / 27;
  const evalFn = (d: Date) => getMoonSiderealLon(d, ayanamsa);
  const lon = evalFn(refDate);
  const idx = Math.floor(lon / span) % 27;
  const pada = Math.floor((lon % span) / (span / 4)) + 1;

  const startTime = findAngleCrossing(evalFn, normalizeDeg(idx * span), 'backward', refDate, 32, 30);
  const endTime = findAngleCrossing(evalFn, normalizeDeg((idx + 1) * span), 'forward', refDate, 32, 30);
  const nextIdx = (idx + 1) % 27;
  const nextEnd = findAngleCrossing(evalFn, normalizeDeg((nextIdx + 1) * span), 'forward', endTime, 32, 30);

  const meta = NAKSHATRA_META[idx];
  const nmeta = NAKSHATRA_META[nextIdx];
  return {
    current: {
      index: idx,
      number: idx + 1,
      name: meta.name,
      sanskrit: meta.sanskrit,
      deityOrLord: `${meta.deity} · ${meta.lord}`,
      meaning: meta.meaning,
      startTime,
      endTime,
      isNextDayEnd: isNextCivilDay(refDate, endTime, timeZone),
      extra: { pada: String(pada), lord: meta.lord, gan: meta.gan, nadi: meta.nadi },
    },
    next: {
      index: nextIdx,
      number: nextIdx + 1,
      name: nmeta.name,
      sanskrit: nmeta.sanskrit,
      deityOrLord: `${nmeta.deity} · ${nmeta.lord}`,
      meaning: nmeta.meaning,
      startTime: endTime,
      endTime: nextEnd,
      isNextDayEnd: isNextCivilDay(refDate, nextEnd, timeZone),
      extra: { lord: nmeta.lord, gan: nmeta.gan, nadi: nmeta.nadi },
    },
  };
}

export function computeYogaAt(
  refDate: Date,
  ayanamsa: AyanamsaType,
  timeZone: string
): { current: TimedElement; next: TimedElement } {
  const span = 360 / 27;
  const evalFn = (d: Date) => getYogaAngle(d, ayanamsa);
  const val = evalFn(refDate);
  const idx = Math.floor(val / span) % 27;

  const startTime = findAngleCrossing(evalFn, normalizeDeg(idx * span), 'backward', refDate, 32, 30);
  const endTime = findAngleCrossing(evalFn, normalizeDeg((idx + 1) * span), 'forward', refDate, 32, 30);
  const nextIdx = (idx + 1) % 27;
  const nextEnd = findAngleCrossing(evalFn, normalizeDeg((nextIdx + 1) * span), 'forward', endTime, 32, 30);

  const meta = YOGA_NAMES[idx];
  const nmeta = YOGA_NAMES[nextIdx];
  return {
    current: {
      index: idx,
      number: idx + 1,
      name: meta.name,
      sanskrit: meta.sanskrit,
      deityOrLord: meta.deity,
      meaning: meta.meaning,
      startTime,
      endTime,
      isNextDayEnd: isNextCivilDay(refDate, endTime, timeZone),
    },
    next: {
      index: nextIdx,
      number: nextIdx + 1,
      name: nmeta.name,
      sanskrit: nmeta.sanskrit,
      deityOrLord: nmeta.deity,
      meaning: nmeta.meaning,
      startTime: endTime,
      endTime: nextEnd,
      isNextDayEnd: isNextCivilDay(refDate, nextEnd, timeZone),
    },
  };
}

export function computeKaranaAt(refDate: Date, timeZone: string): { current: TimedElement; next: TimedElement } {
  const angle = getTithiAngle(refDate);
  const halfIdx = Math.floor(angle / 6) % 60;
  const kIdx = karanaIndexFromHalfTithi(halfIdx);

  const startTime = findAngleCrossing(getTithiAngle, normalizeDeg(halfIdx * 6), 'backward', refDate, 16, 20);
  const endTime = findAngleCrossing(getTithiAngle, normalizeDeg((halfIdx + 1) * 6), 'forward', refDate, 16, 20);
  const nextHalfIdx = (halfIdx + 1) % 60;
  const nextKIdx = karanaIndexFromHalfTithi(nextHalfIdx);
  const nextEnd = findAngleCrossing(getTithiAngle, normalizeDeg((nextHalfIdx + 1) * 6), 'forward', endTime, 16, 20);

  const meta = KARANA_META[kIdx];
  const nmeta = KARANA_META[nextKIdx];
  return {
    current: {
      index: kIdx,
      number: kIdx + 1,
      name: meta.name,
      sanskrit: meta.sanskrit,
      deityOrLord: meta.deity,
      meaning: meta.meaning,
      startTime,
      endTime,
      isNextDayEnd: isNextCivilDay(refDate, endTime, timeZone),
    },
    next: {
      index: nextKIdx,
      number: nextKIdx + 1,
      name: nmeta.name,
      sanskrit: nmeta.sanskrit,
      deityOrLord: nmeta.deity,
      meaning: nmeta.meaning,
      startTime: endTime,
      endTime: nextEnd,
      isNextDayEnd: isNextCivilDay(refDate, nextEnd, timeZone),
    },
  };
}

export function computeLunarMonthInfo(
  sunrise: Date,
  tithiIndex: number,
  options: PanchangOptions
): LunarMonthInfo {
  const prevNm = findNewMoon(sunrise, 'backward');
  const nextNm = findNewMoon(sunrise, 'forward');

  const sunAtStart = getSunSiderealLon(prevNm, options.ayanamsa);
  const sunAtEnd = getSunSiderealLon(nextNm, options.ayanamsa);
  const rashiStart = Math.floor(sunAtStart / 30) % 12;
  const rashiEnd = Math.floor(sunAtEnd / 30) % 12;
  const isAdhika = rashiStart === rashiEnd;

  // Amanta lunar month index: Sun in Meena (11) => Chaitra (0), Mesha (0) => Vaishakha (1)
  const amantaIndex = (rashiStart + 1) % 12;
  const isKrishna = tithiIndex >= 15;
  const displayIndex =
    options.calendarSystem === 'purnimanta' && isKrishna && !isAdhika
      ? (amantaIndex + 1) % 12
      : amantaIndex;

  const base = LUNAR_MONTHS[displayIndex];
  const sunNowRashi = Math.floor(getSunSiderealLon(sunrise, options.ayanamsa) / 30) % 12;
  const regional = LUNAR_MONTHS[sunNowRashi];

  let regionalMonthLabel = regional.tamil;
  if (options.regionalStyle === 'bengali') regionalMonthLabel = `Bengali: ${regional.bengali}`;
  else if (options.regionalStyle === 'malayalam') regionalMonthLabel = `Malayalam: ${regional.malayalam}`;
  else if (options.regionalStyle === 'gujarati') regionalMonthLabel = `Gujarati: ${base.gujarati}`;
  else regionalMonthLabel = `Tamil: ${regional.tamil}`;

  return {
    amantaIndex,
    displayIndex,
    name: isAdhika ? `Adhika ${base.name}` : base.name,
    sanskrit: isAdhika ? `अधिक ${base.sanskrit}` : base.sanskrit,
    isAdhika,
    regionalSolarIndex: sunNowRashi,
    regionalSolarName: RASHI_META[sunNowRashi].short,
    regionalMonthLabel,
  };
}

// Classical Sarvartha Siddhi Yoga nakshatra sets by weekday (0=Sun..6=Sat)
const SARVARTHA_SIDDHI_NAK: number[][] = [
  [0, 3, 7, 11, 12, 18, 20],       // Sun: Ashwini, Rohini, Pushya, U.Phalguni, Hasta, Mula, U.Ashadha
  [3, 4, 7, 16, 21],               // Mon: Rohini, Mrigashira, Pushya, Anuradha, Shravana
  [0, 2, 8, 25],                   // Tue: Ashwini, Krittika, Ashlesha, U.Bhadrapada
  [2, 3, 4, 12, 16],               // Wed: Krittika, Rohini, Mrigashira, Hasta, Anuradha
  [0, 6, 7, 16, 26],               // Thu: Ashwini, Punarvasu, Pushya, Anuradha, Revati
  [0, 6, 16, 21, 26],              // Fri: Ashwini, Punarvasu, Anuradha, Shravana, Revati
  [3, 14, 21],                     // Sat: Rohini, Swati, Shravana
];

// Amrit Siddhi Yoga (weekday, nakshatra)
const AMRIT_SIDDHI_PAIR: Record<number, number> = {
  0: 12, // Sun + Hasta
  1: 4,  // Mon + Mrigashira
  2: 0,  // Tue + Ashwini
  3: 16, // Wed + Anuradha
  4: 7,  // Thu + Pushya
  5: 26, // Fri + Revati
  6: 3,  // Sat + Rohini
};

function getBhadraVasa(moonRashiIndex: number): {
  loka: 'prithvi' | 'swarga' | 'patala';
  lokaLabel: string;
  desc: string;
} {
  // Prithvi / Mrityu Loka: Karka(3), Simha(4), Kumbha(10), Meena(11)
  if ([3, 4, 10, 11].includes(moonRashiIndex)) {
    return {
      loka: 'prithvi',
      lokaLabel: 'Prithvi (Mrityu Loka)',
      desc: 'Bhadra resides on Earth (Mrityu Loka) — traditionally avoided for auspicious ceremonies.',
    };
  }
  // Swarga Loka: Mesha(0), Vrishabha(1), Mithuna(2), Vrishchika(7)
  if ([0, 1, 2, 7].includes(moonRashiIndex)) {
    return {
      loka: 'swarga',
      lokaLabel: 'Swarga Loka (Benign)',
      desc: 'Bhadra resides in Swarga Loka — traditionally does not obstruct auspicious earthly work.',
    };
  }
  // Patala Loka: Kanya(5), Tula(6), Dhanu(8), Makara(9)
  return {
    loka: 'patala',
    lokaLabel: 'Patala Loka (Benign)',
    desc: 'Bhadra resides in Patala Loka — traditionally benign and favorable for prosperity.',
  };
}

/**
 * Classical Shivavasa Cakra: ((tithi 1..30) * 2 + 5) mod 7
 */
export function computeShivavasa(tithiIndex0to29: number): PanchangDay['shivavasa'] {
  const days = tithiIndex0to29 + 1;
  const rem = (days * 2 + 5) % 7;
  const table: Record<number, { location: string; sanskrit: string; status: 'auspicious' | 'caution'; note: string }> = {
    1: { location: 'Kailasa', sanskrit: 'कैलास वास', status: 'auspicious', note: 'Auspicious for Rudrabhisheka — brings peace and happiness.' },
    2: { location: 'Gauri-Sannidhi', sanskrit: 'गौरी सन्निधि', status: 'auspicious', note: 'With Mahadevi — ideal for harmony, family wellbeing, and prosperity.' },
    3: { location: 'Vrishabharudha', sanskrit: 'वृषभारूढ़', status: 'auspicious', note: 'Seated on Nandi — highly supportive for sincere prayers.' },
    4: { location: 'Sabha', sanskrit: 'सभा वास', status: 'caution', note: 'In assembly — traditionally skipped for optional Rudrabhisheka.' },
    5: { location: 'Bhojana', sanskrit: 'भोजन वास', status: 'caution', note: 'Partaking — traditionally avoided for optional Rudrabhisheka.' },
    6: { location: 'Krida', sanskrit: 'क्रीड़ा वास', status: 'caution', note: 'Sporting — traditionally avoided for optional Rudrabhisheka.' },
    0: { location: 'Smashana', sanskrit: 'श्मशान वास', status: 'caution', note: 'Traditionally reserved for regular nitya worship, not optional abhisheka.' },
  };
  return { index: rem, ...table[rem] };
}

/**
 * Classical Agnivasa for Homa/Yajna: (tithi 1..30 + vara 1..7 + 1) mod 4
 */
export function computeAgnivasa(tithiIndex0to29: number, weekdayIndex0to6: number): PanchangDay['agnivasa'] {
  const rem = (tithiIndex0to29 + 1 + (weekdayIndex0to6 + 1) + 1) % 4;
  if (rem === 0 || rem === 3) {
    return { index: rem, location: 'Prithvi (Earth)', sanskrit: 'पृथ्वी वास', status: 'auspicious', note: 'Agni resides on Earth — auspicious for scheduled sacred homas.' };
  }
  if (rem === 1) {
    return { index: rem, location: 'Akasha (Sky)', sanskrit: 'आकाश वास', status: 'caution', note: 'Agni in the sky — optional homas are traditionally deferred.' };
  }
  return { index: rem, location: 'Patala', sanskrit: 'पाताल वास', status: 'caution', note: 'Agni in Patala — optional homas are traditionally deferred.' };
}

const DISHA_SHOOLA_TABLE: PanchangDay['dishaShoola'][] = [
  { direction: 'West', sanskrit: 'पश्चिम शूल', parihara: 'Traditional mitigation: consume a bit of dalia or ghee before departing.' },
  { direction: 'East', sanskrit: 'पूर्व शूल', parihara: 'Traditional mitigation: look in a mirror before stepping out.' },
  { direction: 'North', sanskrit: 'उत्तर शूल', parihara: 'Traditional mitigation: take a small taste of jaggery (gud).' },
  { direction: 'North', sanskrit: 'उत्तर शूल', parihara: 'Traditional mitigation: taste a little coriander (dhania) or sesame.' },
  { direction: 'South', sanskrit: 'दक्षिण शूल', parihara: 'Traditional mitigation: taste curd (dahi) before setting out.' },
  { direction: 'West', sanskrit: 'पश्चिम शूल', parihara: 'Traditional mitigation: taste barley or curd before travel.' },
  { direction: 'East', sanskrit: 'पूर्व शूल', parihara: 'Traditional mitigation: taste ginger or urad before travel.' },
];

/**
 * Classical Muhurta Chintamani Panchaka Rahita formula:
 * (Tithi 1..30 + Vara Sun=1..Sat=7 + Nakshatra 1..27 + Lagna Ari=1..Pis=12) mod 9
 */
export function computePanchakaMod9(
  tithi1to30: number,
  weekdayIndex0to6: number,
  nakshatra1to27: number,
  lagnaRashi1to12: number
): PanchangDay['panchakaMod9'] {
  const rem = (tithi1to30 + (weekdayIndex0to6 + 1) + nakshatra1to27 + lagnaRashi1to12) % 9;
  const badNames: Record<number, string> = {
    1: 'Mrityu Panchaka',
    2: 'Agni Panchaka',
    4: 'Raja Panchaka',
    6: 'Chora Panchaka',
    8: 'Roga Panchaka',
  };
  if (badNames[rem]) {
    return {
      remainder: rem,
      name: badNames[rem],
      status: 'avoid',
      note: `${badNames[rem]} (mod 9 = ${rem}) — traditionally avoided for major auspicious Lagna.`,
    };
  }
  return {
    remainder: rem,
    name: 'Panchaka Rahita',
    status: 'safe',
    note: `Free from the 5 classical Panchaka blemishes (mod 9 = ${rem}).`,
  };
}

function computeSpecialYogas(
  weekdayIndex: number,
  nakshatra: TimedElement,
  karana: TimedElement,
  nextKarana: TimedElement,
  moonSiderealLon: number
): { yogas: SpecialYoga[]; panchak: boolean; bhadra: PanchangDay['bhadra'] } {
  const yogas: SpecialYoga[] = [];

  if (SARVARTHA_SIDDHI_NAK[weekdayIndex]?.includes(nakshatra.index)) {
    yogas.push({
      id: 'sarvartha-siddhi',
      name: 'Sarvartha Siddhi Yoga',
      sanskrit: 'सर्वार्थ सिद्धि योग',
      kind: 'auspicious',
      description: 'Supports accomplishment in all sincere undertakings started during this Nakshatra.',
      startTime: nakshatra.startTime,
      endTime: nakshatra.endTime,
    });
  }

  if (AMRIT_SIDDHI_PAIR[weekdayIndex] === nakshatra.index) {
    yogas.push({
      id: 'amrit-siddhi',
      name: 'Amrit Siddhi Yoga',
      sanskrit: 'अमृत सिद्धि योग',
      kind: 'auspicious',
      description: 'Rare nectar combination prized for lasting success, learning, and auspicious milestones.',
      startTime: nakshatra.startTime,
      endTime: nakshatra.endTime,
    });
  }

  if (weekdayIndex === 0 && nakshatra.index === 7) {
    yogas.push({
      id: 'ravi-pushya',
      name: 'Ravi Pushya Yoga',
      sanskrit: 'रवि पुष्य योग',
      kind: 'auspicious',
      description: 'Highly revered Sunday-Pushya yoga favorable for gold, learning, and new ventures.',
    });
  } else if (weekdayIndex === 4 && nakshatra.index === 7) {
    yogas.push({
      id: 'guru-pushya',
      name: 'Guru Pushya Yoga',
      sanskrit: 'गुरु पुष्य योग',
      kind: 'auspicious',
      description: 'One of the year’s finest yogas for property, study, investments, and spiritual initiation.',
    });
  }

  // Panchak: Moon in Dhanishta 3rd pada (300°) through end of Revati (360°)
  const panchak = moonSiderealLon >= 300 && moonSiderealLon < 360;
  if (panchak) {
    yogas.push({
      id: 'panchak',
      name: 'Panchak',
      sanskrit: 'पञ्चक',
      kind: 'caution',
      description: 'Moon traverses Dhanishta–Revati; traditional custom avoids roof work or wood hoarding.',
    });
  }

  // Bhadra (Vishti Karana) with classical Bhadra Vasa (Loka) distinction
  const moonRashiIdx = Math.floor(moonSiderealLon / 30) % 12;
  const vasa = getBhadraVasa(moonRashiIdx);
  let bhadra: PanchangDay['bhadra'] = { active: false };
  if (karana.index === 6) {
    bhadra = {
      active: true,
      loka: vasa.loka,
      lokaLabel: vasa.lokaLabel,
      startTime: karana.startTime,
      endTime: karana.endTime,
    };
  } else if (nextKarana.index === 6) {
    bhadra = {
      active: false,
      loka: vasa.loka,
      lokaLabel: vasa.lokaLabel,
      startTime: nextKarana.startTime,
      endTime: nextKarana.endTime,
    };
  }
  if (bhadra.active) {
    yogas.push({
      id: 'bhadra',
      name: `Bhadra · ${vasa.lokaLabel}`,
      sanskrit: 'भद्रा वास',
      kind: vasa.loka === 'prithvi' ? 'caution' : 'auspicious',
      description: vasa.desc,
      startTime: bhadra.startTime,
      endTime: bhadra.endTime,
    });
  }

  return { yogas, panchak, bhadra };
}

export function computeSamvatAndSamvatsara(dateKey: string, lunarMonthIndex: number, isKrishna: boolean, calendarSystem: 'purnimanta' | 'amanta') {
  const [y, m] = dateKey.split('-').map(Number);
  // Hindu new year starts at Chaitra Shukla Pratipada (usually Mar/Apr)
  const isBeforeNewYear = m <= 2 || (m === 3 && lunarMonthIndex >= 10) || (m === 4 && lunarMonthIndex >= 11);
  const shakaSamvat = y - 78 - (isBeforeNewYear ? 1 : 0);
  let vikramSamvat = shakaSamvat + 135;
  // Gujarati Kartakadi starts at Kartika, handled optionally via standard Chaitradi here
  void isKrishna;
  void calendarSystem;
  // Standard South/North Jovian Samvatsara mapping: Shaka 1947 (2025-26) = Vishvavasu (index 38), Shaka 1948 (2026-27) = Parabhava (index 39)
  const samvatsaraIdx = ((shakaSamvat + 11) % 60 + 60) % 60;
  return {
    vikramSamvat,
    shakaSamvat,
    samvatsara: {
      index: samvatsaraIdx,
      ...SAMVATSARA_NAMES[samvatsaraIdx],
    },
  };
}

export function computePanchangDay(
  dateKey: string,
  location: PanchangDay['location'],
  optionsInput?: Partial<PanchangOptions>,
  attachFestivals = false
): PanchangDay {
  const options: PanchangOptions = {
    ...DEFAULTS,
    calendarSystem: location.defaultCalendarSystem,
    ...optionsInput,
  };

  const weekdayIndex = getWeekdayForDateKey(dateKey);
  const { sunrise, sunset, nextSunrise, moonrise, moonset } = getRiseSetForDay(
    dateKey,
    location,
    options.sunriseMode ?? 'upper-limb'
  );
  const tz = location.ianaTimezone;

  const tithiPair = computeTithiAt(sunrise, tz);
  const nakPair = computeNakshatraAt(sunrise, options.ayanamsa, tz);
  const yogaPair = computeYogaAt(sunrise, options.ayanamsa, tz);
  const karanaPair = computeKaranaAt(sunrise, tz);

  const moonInfo = getMoonInfo(sunrise);
  const sunLon = getSunSiderealLon(sunrise, options.ayanamsa);
  const moonLon = getMoonSiderealLon(sunrise, options.ayanamsa);
  const sunRashiIdx = Math.floor(sunLon / 30) % 12;
  const moonRashiIdx = Math.floor(moonLon / 30) % 12;

  const paksha: 'Shukla' | 'Krishna' = tithiPair.current.index < 15 ? 'Shukla' : 'Krishna';
  const lunarMonth = computeLunarMonthInfo(sunrise, tithiPair.current.index, options);
  const { vikramSamvat, shakaSamvat, samvatsara } = computeSamvatAndSamvatsara(
    dateKey,
    lunarMonth.amantaIndex,
    paksha === 'Krishna',
    options.calendarSystem
  );

  // Ayana: sidereal Sun in Makara..Mithuna (rashis 9,10,11,0,1,2) is Uttarayana
  const isUttarayana = sunRashiIdx >= 9 || sunRashiIdx <= 2;
  const ayana = isUttarayana
    ? { name: 'Uttarayana' as const, sanskrit: 'उत्तरायण' }
    : { name: 'Dakshinayana' as const, sanskrit: 'दक्षिणायन' };

  // Ritu from lunar month (0,1 -> Vasanta, 2,3 -> Grishma, ...)
  const rituIdx = Math.floor(lunarMonth.amantaIndex / 2) % 6;
  const ritu = RITU_META[rituIdx];

  const muhurats = computeMuhuratWindows(weekdayIndex, sunrise, sunset, nextSunrise, nakPair.current);
  const choghadiya = computeChoghadiya(weekdayIndex, sunrise, sunset, nextSunrise);
  const horas = computeHoras(weekdayIndex, sunrise, sunset, nextSunrise);
  const { yogas: specialYogas, panchak, bhadra } = computeSpecialYogas(
    weekdayIndex,
    nakPair.current,
    karanaPair.current,
    karanaPair.next,
    moonLon
  );

  const varaMeta = VARA_META[weekdayIndex];
  const day: PanchangDay = {
    dateKey,
    weekdayIndex,
    location,
    options,
    sunrise,
    sunset,
    nextSunrise,
    moonrise,
    moonset,
    dinamanaMinutes: Math.round((sunset.getTime() - sunrise.getTime()) / 60000),
    ratrimanaMinutes: Math.round((nextSunrise.getTime() - sunset.getTime()) / 60000),
    moonIllumination: moonInfo.illumination,
    moonElongation: moonInfo.elongation,
    moonPhaseName: moonInfo.phaseName,
    paksha,
    tithi: tithiPair.current,
    nextTithi: tithiPair.next,
    nakshatra: nakPair.current,
    nextNakshatra: nakPair.next,
    yoga: yogaPair.current,
    nextYoga: yogaPair.next,
    karana: karanaPair.current,
    nextKarana: karanaPair.next,
    vara: {
      index: weekdayIndex,
      ...varaMeta,
    },
    lunarMonth,
    vikramSamvat,
    shakaSamvat,
    samvatsara,
    ayana,
    ritu,
    sunRashi: {
      index: sunRashiIdx,
      name: RASHI_META[sunRashiIdx].name,
      sanskrit: RASHI_META[sunRashiIdx].sanskrit,
      degreeInSign: sunLon % 30,
    },
    moonRashi: {
      index: moonRashiIdx,
      name: RASHI_META[moonRashiIdx].name,
      sanskrit: RASHI_META[moonRashiIdx].sanskrit,
      degreeInSign: moonLon % 30,
    },
    muhurats,
    choghadiya,
    horas,
    specialYogas,
    panchak,
    bhadra,
    shivavasa: computeShivavasa(tithiPair.current.index),
    agnivasa: computeAgnivasa(tithiPair.current.index, weekdayIndex),
    dishaShoola: DISHA_SHOOLA_TABLE[weekdayIndex],
    panchakaMod9: computePanchakaMod9(
      tithiPair.current.index + 1,
      weekdayIndex,
      nakPair.current.index + 1,
      ((Math.floor(sunLon / 30) % 12) + 1) // Sunrise Sun Lagna approx (exact Lagna used in Muhurat Finder)
    ),
    festivals: [],
    ayanamsaDeg: getAyanamsaDeg(sunrise, options.ayanamsa),
  };

  if (attachFestivals) {
    // Lazy import to prevent circular initialization surprises
    void localDateTimeToUtc;
    void addDaysToDateKey;
  }
  return day;
}

export function getMonthDays(
  year: number,
  month1Based: number,
  location: PanchangDay['location'],
  optionsInput?: Partial<PanchangOptions>
): PanchangDay[] {
  const daysInMonth = new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
  const list: PanchangDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month1Based).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    list.push(computePanchangDay(key, location, optionsInput, false));
  }
  return list;
}
