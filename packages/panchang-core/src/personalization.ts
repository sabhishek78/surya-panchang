import { LUNAR_MONTHS, TARABALA_META, TITHI_NAMES } from './constants';
import { addDaysToDateKey, getDateKeyInTimezone, getRiseSetForDay, getTithiAngle } from './ephemeris';
import { computeLunarMonthInfo } from './panchang';
import type {
  FamilyProfile,
  Location,
  LunarAnniversary,
  PanchangDay,
  PersonalGuidance,
} from './types';
import { DEFAULT_PANCHANG_OPTIONS } from './types';

export function computePersonalGuidance(
  day: PanchangDay,
  profile: FamilyProfile
): PersonalGuidance {
  // Tarabala: 1-based count from Janma Nakshatra to Transit Nakshatra, mod 9
  const taraOffset = ((day.nakshatra.index - profile.janmaNakshatraIndex + 27) % 27) % 9;
  const taraMeta = TARABALA_META[taraOffset];

  // Chandrabala: house 1..12 from Janma Rashi to Transit Moon Rashi
  const chandraHouse = ((day.moonRashi.index - profile.janmaRashiIndex + 12) % 12) + 1;
  let chandraStatus: 'auspicious' | 'neutral' | 'caution' = 'neutral';
  let chandraAdvice = 'Balanced emotional flow; steady routine works best.';

  if ([1, 3, 6, 7, 10, 11].includes(chandraHouse)) {
    chandraStatus = 'auspicious';
    chandraAdvice = `Moon is in house ${chandraHouse} from your Rashi—supportive for initiative, meetings, and peace of mind.`;
  } else if ([4, 8, 12].includes(chandraHouse)) {
    chandraStatus = 'caution';
    chandraAdvice = `Moon is in house ${chandraHouse} from your Rashi (Chandrashtama/sensitive)—favor calm decisions and avoid unnecessary stress.`;
  } else {
    chandraStatus = 'neutral';
    chandraAdvice = `Moon is in house ${chandraHouse} from your Rashi—steady energy for planning and routine tasks.`;
  }

  let score = 55;
  if (taraMeta.status === 'auspicious') score += 25;
  else if (taraMeta.status === 'caution') score -= 18;
  if (chandraStatus === 'auspicious') score += 20;
  else if (chandraStatus === 'caution') score -= 22;
  if (day.specialYogas.some((y) => y.kind === 'auspicious')) score += 5;
  score = Math.max(15, Math.min(98, score));

  let overallSummary = 'Balanced day—stick to steady plans and align important tasks with Shubh Choghadiya.';
  if (score >= 80) {
    overallSummary = 'Highly supportive personal window today—favorable for starting meaningful work, travel, and key conversations.';
  } else if (score <= 42) {
    overallSummary = 'Mindful pacing advised today—ideal for inner focus, prayers, reflection, and completing ongoing tasks.';
  }

  return {
    profile,
    tarabala: {
      index: taraOffset,
      name: taraMeta.name,
      sanskrit: taraMeta.sanskrit,
      status: taraMeta.status,
      advice: taraMeta.advice,
    },
    chandrabala: {
      house: chandraHouse,
      status: chandraStatus,
      advice: chandraAdvice,
    },
    overallScore: score,
    overallSummary,
  };
}

/**
 * Finds the next Gregorian recurrence of a family member's Vedic Birthday (Tithi Pravesha)
 * OR an ancestor's Annual Shraddha Tithi over the upcoming 385 days.
 */
export function findNextLunarAnniversaries(
  profiles: FamilyProfile[],
  currentLocation: Location,
  fromDate: Date = new Date()
): LunarAnniversary[] {
  const fromKey = getDateKeyInTimezone(fromDate, currentLocation.ianaTimezone);
  const results: LunarAnniversary[] = [];

  for (const profile of profiles) {
    let targetAmantaMonth = profile.shraddhaMonthIndex ?? 0;
    let targetTithiIndex = 0;

    if (profile.isShraddha) {
      const num = Math.max(1, Math.min(15, profile.shraddhaTithiNumber ?? 1));
      targetTithiIndex = profile.shraddhaPaksha === 'Krishna' ? 14 + num : num - 1;
    } else {
      // Derive lunar month & tithi from birthDateIso at noon in current location
      const birthSr = getRiseSetForDay(profile.birthDateIso, currentLocation).sunrise;
      targetTithiIndex = Math.floor(getTithiAngle(birthSr) / 12) % 30;
      const lm = computeLunarMonthInfo(birthSr, targetTithiIndex, {
        ...DEFAULT_PANCHANG_OPTIONS,
        calendarSystem: 'amanta',
      });
      targetAmantaMonth = lm.amantaIndex;
    }

    // Scan up to 385 days ahead for exact Amanta Month + Tithi match
    // Per Dharmashastra, Shraddha Tithi uses Aparahna Kala (~70% from sunrise to sunset);
    // Janma Tithi (Vedic Birthday) uses local sunrise.
    let matchedKey: string | null = null;
    for (let i = 0; i <= 385; i++) {
      const candidateKey = addDaysToDateKey(fromKey, i);
      const rs = getRiseSetForDay(candidateKey, currentLocation);
      const evalInstant = profile.isShraddha
        ? new Date(rs.sunrise.getTime() + (rs.sunset.getTime() - rs.sunrise.getTime()) * 0.7)
        : rs.sunrise;
      const tIdx = Math.floor(getTithiAngle(evalInstant) / 12) % 30;
      if (tIdx !== targetTithiIndex) continue;
      const lm = computeLunarMonthInfo(evalInstant, tIdx, {
        ...DEFAULT_PANCHANG_OPTIONS,
        calendarSystem: 'amanta',
      });
      if (lm.amantaIndex === targetAmantaMonth && !lm.isAdhika) {
        matchedKey = candidateKey;
        const fromMs = new Date(`${fromKey}T00:00:00Z`).getTime();
        const matchMs = new Date(`${matchedKey}T00:00:00Z`).getTime();
        results.push({
          profile,
          dateKey: matchedKey,
          tithiLabel: TITHI_NAMES[targetTithiIndex].name,
          monthLabel: LUNAR_MONTHS[targetAmantaMonth].name,
          daysUntil: Math.round((matchMs - fromMs) / 86400000),
          kind: profile.isShraddha ? 'shraddha' : 'vedic-birthday',
        });
        break;
      }
    }
  }

  return results.sort((a, b) => a.daysUntil - b.daysUntil);
}
