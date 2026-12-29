import {
  CHOGHADIYA_CYCLE,
  DAY_CHOGHADIYA_START,
  DEFAULT_CHOGHADIYA_SLOTS,
  HORA_CHALDEAN_ORDER,
  NAKSHATRA_META,
  NIGHT_CHOGHADIYA_START,
  WEEKDAY_HORA_START,
} from './constants';
import type { ChoghadiyaSlot, HoraSlot, MuhuratWindow, TimedElement, VedicTime } from './types';

// 1-indexed 1/8th daytime slot numbers (0..7)
const RAHU_KAAL_SLOT = [7, 1, 6, 4, 5, 3, 2]; // Sun..Sat
const YAMAGANDA_SLOT = [4, 3, 2, 1, 0, 6, 5]; // Sun..Sat
const GULIKA_SLOT = [6, 5, 4, 3, 2, 1, 0]; // Sun..Sat

// Classical Dur Muhurat 1/15th daytime muhurta indices (0-based)
const DUR_MUHURAT_DAY_SLOTS: number[][] = [
  [13],       // Sunday: 14th muhurta
  [8, 11],    // Monday: 9th & 12th
  [3],        // Tuesday: 4th (+ night 7th handled in text)
  [7],        // Wednesday: 8th
  [5, 11],    // Thursday: 6th & 12th
  [3, 8],     // Friday: 4th & 9th
  [0, 1],     // Saturday: 1st & 2nd
];

export function computeMuhuratWindows(
  weekdayIndex: number,
  sunrise: Date,
  sunset: Date,
  nextSunrise: Date,
  activeNakshatra: TimedElement
): MuhuratWindow[] {
  const srMs = sunrise.getTime();
  const ssMs = sunset.getTime();
  const nsrMs = nextSunrise.getTime();
  const dinamana = ssMs - srMs;
  const ratrimana = nsrMs - ssMs;
  const octDay = dinamana / 8;
  const muhDay = dinamana / 15;
  const muhNight = ratrimana / 15;

  const windows: MuhuratWindow[] = [
    {
      id: 'brahma-muhurta',
      name: 'Brahma Muhurta',
      sanskrit: 'ब्रह्म मुहूर्त',
      kind: 'auspicious',
      startTime: new Date(srMs - 96 * 60000),
      endTime: new Date(srMs - 48 * 60000),
      description: 'Pre-dawn sanctuary window ideal for meditation, study, and morning prayers.',
    },
    {
      id: 'pratah-sandhya',
      name: 'Pratah Sandhya',
      sanskrit: 'प्रातः सन्ध्या',
      kind: 'auspicious',
      startTime: new Date(srMs - 72 * 60000),
      endTime: new Date(srMs),
      description: 'Dawn twilight transition for Sandhyavandana and Surya Arghya.',
    },
    {
      id: 'abhijit-muhurta',
      name: 'Abhijit Muhurta',
      sanskrit: 'अभिजित मुहूर्त',
      kind: weekdayIndex === 3 ? 'neutral' : 'auspicious',
      startTime: new Date(srMs + 7 * muhDay),
      endTime: new Date(srMs + 8 * muhDay),
      description:
        weekdayIndex === 3
          ? 'Solar midday window (traditionally skipped on Wednesdays for major starts).'
          : 'Victory muhurta around solar noon—clears most minor doshas for key starts.',
    },
    {
      id: 'vijaya-muhurta',
      name: 'Vijaya Muhurta',
      sanskrit: 'विजय मुहूर्त',
      kind: 'auspicious',
      startTime: new Date(srMs + 10 * muhDay),
      endTime: new Date(srMs + 11 * muhDay),
      description: 'Afternoon window favoring success in important tasks and initiatives.',
    },
    {
      id: 'godhuli-muhurta',
      name: 'Godhuli Muhurta',
      sanskrit: 'गोधूलि मुहूर्त',
      kind: 'auspicious',
      startTime: new Date(ssMs - 12 * 60000),
      endTime: new Date(ssMs + 12 * 60000),
      description: 'Gentle sunset dusk hour traditionally auspicious for prayers and ceremonies.',
    },
    {
      id: 'nishita-kaal',
      name: 'Nishita Kaal',
      sanskrit: 'निशीथ काल',
      kind: 'auspicious',
      startTime: new Date(ssMs + 7 * muhNight),
      endTime: new Date(ssMs + 8 * muhNight),
      description: 'Midnight stillness window sacred for Shiva, Devi, and deep mantra practice.',
    },
  ];

  // Amrit Kaal & Varjyam (Tyajya Kala) derived from active Nakshatra duration
  const nakMeta = NAKSHATRA_META[activeNakshatra.index];
  if (nakMeta) {
    const nakDur = activeNakshatra.endTime.getTime() - activeNakshatra.startTime.getTime();
    const amritStartMs = activeNakshatra.startTime.getTime() + (nakMeta.amritGhati / 60) * nakDur;
    const amritEndMs = amritStartMs + (4 / 60) * nakDur;
    windows.push({
      id: 'amrit-kaal',
      name: 'Amrit Kaal',
      sanskrit: 'अमृत काल',
      kind: 'auspicious',
      startTime: new Date(amritStartMs),
      endTime: new Date(amritEndMs),
      description: `Nectar window of ${nakMeta.name} Nakshatra—ideal for auspicious beginnings.`,
    });

    const varjyamStartMs = activeNakshatra.startTime.getTime() + (nakMeta.varjyamGhati / 60) * nakDur;
    const varjyamEndMs = varjyamStartMs + (4 / 60) * nakDur;
    windows.push({
      id: 'varjyam',
      name: 'Varjyam (Tyajya)',
      sanskrit: 'वर्ज्यम् / त्याज्य काल',
      kind: 'inauspicious',
      startTime: new Date(varjyamStartMs),
      endTime: new Date(varjyamEndMs),
      description: `Inauspicious 4-ghati portion of ${nakMeta.name} Nakshatra—traditionally avoided for new starts.`,
    });
  }

  // Inauspicious periods
  const rahuIdx = RAHU_KAAL_SLOT[weekdayIndex];
  const yamaIdx = YAMAGANDA_SLOT[weekdayIndex];
  const gulikaIdx = GULIKA_SLOT[weekdayIndex];

  windows.push(
    {
      id: 'rahu-kaal',
      name: 'Rahu Kaal',
      sanskrit: 'राहु काल',
      kind: 'inauspicious',
      startTime: new Date(srMs + rahuIdx * octDay),
      endTime: new Date(srMs + (rahuIdx + 1) * octDay),
      description: 'Avoid initiating new auspicious events, contracts, or major journeys.',
    },
    {
      id: 'yamaganda',
      name: 'Yamaganda',
      sanskrit: 'यमगण्ड',
      kind: 'inauspicious',
      startTime: new Date(srMs + yamaIdx * octDay),
      endTime: new Date(srMs + (yamaIdx + 1) * octDay),
      description: 'Traditionally avoided for travel and important auspicious ceremonies.',
    },
    {
      id: 'gulika-kaal',
      name: 'Gulika Kaal',
      sanskrit: 'गुलिक काल',
      kind: 'inauspicious',
      startTime: new Date(srMs + gulikaIdx * octDay),
      endTime: new Date(srMs + (gulikaIdx + 1) * octDay),
      description: 'Time ruled by Gulika; avoid actions you do not wish repeated adversely.',
    }
  );

  // Dur Muhurat slots
  const durSlots = DUR_MUHURAT_DAY_SLOTS[weekdayIndex] ?? [];
  durSlots.forEach((slotIdx, i) => {
    windows.push({
      id: `dur-muhurat-${i + 1}`,
      name: durSlots.length > 1 ? `Dur Muhurat ${i + 1}` : 'Dur Muhurat',
      sanskrit: 'दुर्मुहूर्त',
      kind: 'inauspicious',
      startTime: new Date(srMs + slotIdx * muhDay),
      endTime: new Date(srMs + (slotIdx + 1) * muhDay),
      description: 'Brief unfavorable daytime interval—pause new auspicious starts.',
    });
  });

  return windows.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
}

export function computeChoghadiya(
  weekdayIndex: number,
  sunrise: Date,
  sunset: Date,
  nextSunrise: Date
): ChoghadiyaSlot[] {
  const slots: ChoghadiyaSlot[] = [];
  const srMs = sunrise.getTime();
  const ssMs = sunset.getTime();
  const dayStep = (ssMs - srMs) / 8;
  const nightStep = (nextSunrise.getTime() - ssMs) / 8;

  const dayStart = DAY_CHOGHADIYA_START[weekdayIndex];
  for (let i = 0; i < 8; i++) {
    const key = CHOGHADIYA_CYCLE[(dayStart + i) % 7];
    const meta = DEFAULT_CHOGHADIYA_SLOTS[key];
    slots.push({
      index: i,
      name: key,
      sanskrit: meta.sanskrit,
      lord: meta.lord,
      quality: meta.quality,
      period: 'day',
      startTime: new Date(srMs + i * dayStep),
      endTime: new Date(srMs + (i + 1) * dayStep),
      note: meta.note,
    });
  }

  const nightStart = NIGHT_CHOGHADIYA_START[weekdayIndex];
  for (let i = 0; i < 8; i++) {
    const key = CHOGHADIYA_CYCLE[(nightStart + i) % 7];
    const meta = DEFAULT_CHOGHADIYA_SLOTS[key];
    slots.push({
      index: i + 8,
      name: key,
      sanskrit: meta.sanskrit,
      lord: meta.lord,
      quality: meta.quality,
      period: 'night',
      startTime: new Date(ssMs + i * nightStep),
      endTime: new Date(ssMs + (i + 1) * nightStep),
      note: meta.note,
    });
  }

  return slots;
}

export function computeHoras(
  weekdayIndex: number,
  sunrise: Date,
  sunset: Date,
  nextSunrise: Date
): HoraSlot[] {
  const slots: HoraSlot[] = [];
  const srMs = sunrise.getTime();
  const ssMs = sunset.getTime();
  const dayStep = (ssMs - srMs) / 12;
  const nightStep = (nextSunrise.getTime() - ssMs) / 12;
  const startIdx = WEEKDAY_HORA_START[weekdayIndex];

  for (let i = 0; i < 12; i++) {
    const h = HORA_CHALDEAN_ORDER[(startIdx + i) % 7];
    slots.push({
      index: i,
      planet: h.planet,
      sanskrit: h.sanskrit,
      period: 'day',
      startTime: new Date(srMs + i * dayStep),
      endTime: new Date(srMs + (i + 1) * dayStep),
      favorableFor: h.favorableFor,
    });
  }
  for (let i = 0; i < 12; i++) {
    const h = HORA_CHALDEAN_ORDER[(startIdx + 12 + i) % 7];
    slots.push({
      index: i + 12,
      planet: h.planet,
      sanskrit: h.sanskrit,
      period: 'night',
      startTime: new Date(ssMs + i * nightStep),
      endTime: new Date(ssMs + (i + 1) * nightStep),
      favorableFor: h.favorableFor,
    });
  }
  return slots;
}

/**
 * Computes classical Vedic time since local sunrise:
 * 1 Ghati = 24 minutes, 1 Pala = 24 seconds, 1 Vipala = 0.4 seconds.
 */
export function getVedicTime(now: Date, sunrise: Date): VedicTime {
  let diffMs = now.getTime() - sunrise.getTime();
  if (diffMs < 0) {
    diffMs += 24 * 3600000;
  }
  const totalSeconds = diffMs / 1000;
  const ghati = Math.floor(totalSeconds / 1440) % 60;
  const remAfterGhati = totalSeconds % 1440;
  const pala = Math.floor(remAfterGhati / 24);
  const remAfterPala = remAfterGhati % 24;
  const vipala = Math.floor(remAfterPala / 0.4);
  const formatted = `${String(ghati).padStart(2, '0')} Gh ${String(pala).padStart(2, '0')} Pa ${String(vipala).padStart(2, '0')} Vi`;
  return {
    ghati,
    pala,
    vipala,
    formatted,
    sinceSunriseMinutes: Math.floor(totalSeconds / 60),
  };
}
