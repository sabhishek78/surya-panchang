import { addDaysToDateKey } from './ephemeris';
import { computePanchangDay } from './panchang';
import { computePersonalGuidance } from './personalization';
import type {
  FamilyProfile,
  Location,
  MuhuratIntent,
  MuhuratSuggestion,
  PanchangOptions,
} from './types';

interface IntentRule {
  label: string;
  goodWeekdays: number[];
  goodNakshatras: number[]; // indices 0..26
  avoidPanchak?: boolean;
  avoidTuesday?: boolean;
}

const INTENT_RULES: Record<MuhuratIntent, IntentRule> = {
  'griha-pravesh': {
    label: 'Griha Pravesh (Housewarming)',
    goodWeekdays: [1, 3, 4, 5],
    goodNakshatras: [3, 4, 11, 16, 20, 25, 26], // Rohini, Mrigashira, U.Phalguni, Anuradha, U.Ashadha, U.Bhadrapada, Revati
    avoidPanchak: true,
    avoidTuesday: true,
  },
  vehicle: {
    label: 'Vehicle Purchase',
    goodWeekdays: [0, 1, 3, 4, 5],
    goodNakshatras: [0, 3, 6, 7, 12, 13, 14, 21, 22, 23, 26],
    avoidTuesday: true,
  },
  business: {
    label: 'Business / New Venture',
    goodWeekdays: [0, 1, 3, 4, 5],
    goodNakshatras: [0, 3, 6, 7, 11, 12, 13, 14, 16, 20, 21, 25, 26],
    avoidTuesday: true,
  },
  property: {
    label: 'Property & Real Estate',
    goodWeekdays: [1, 3, 4, 5],
    goodNakshatras: [3, 4, 7, 11, 12, 16, 20, 21, 25, 26],
    avoidPanchak: true,
  },
  travel: {
    label: 'Important Travel',
    goodWeekdays: [1, 3, 4, 5],
    goodNakshatras: [0, 4, 6, 7, 12, 14, 16, 21, 22, 26],
  },
  vivah: {
    label: 'Vivah (Marriage)',
    goodWeekdays: [1, 3, 4, 5],
    goodNakshatras: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26],
    avoidPanchak: true,
    avoidTuesday: true,
  },
};

export const MUHURAT_INTENT_LABELS: { id: MuhuratIntent; label: string }[] = [
  { id: 'griha-pravesh', label: 'Griha Pravesh' },
  { id: 'vehicle', label: 'Vehicle Purchase' },
  { id: 'business', label: 'New Venture' },
  { id: 'property', label: 'Property' },
  { id: 'travel', label: 'Travel' },
  { id: 'vivah', label: 'Vivah' },
];

const RIKTA_TITHIS = [3, 8, 13, 18, 23, 28, 29]; // 4, 9, 14, Amavasya

export function findMuhurats(
  intent: MuhuratIntent,
  startDateKey: string,
  daysToSearch: number,
  location: Location,
  optionsInput?: Partial<PanchangOptions>,
  personalProfile?: FamilyProfile
): MuhuratSuggestion[] {
  const rule = INTENT_RULES[intent];
  const suggestions: MuhuratSuggestion[] = [];

  for (let i = 0; i < daysToSearch; i++) {
    const dateKey = addDaysToDateKey(startDateKey, i);
    const day = computePanchangDay(dateKey, location, optionsInput, false);

    let score = 45;
    const reasons: string[] = [];
    const cautions: string[] = [];

    if (RIKTA_TITHIS.includes(day.tithi.index)) {
      continue; // Skip Rikta/Amavasya outright
    }

    if (rule.goodWeekdays.includes(day.weekdayIndex)) {
      score += 14;
      reasons.push(`Favorable weekday (${day.vara.name})`);
    } else if (rule.avoidTuesday && day.weekdayIndex === 2) {
      cautions.push('Tuesday traditionally avoided for this intent');
      score -= 18;
    }

    if (rule.goodNakshatras.includes(day.nakshatra.index)) {
      score += 24;
      reasons.push(`${day.nakshatra.name} Nakshatra strongly suits ${rule.label}`);
    } else {
      continue; // Keep recommendations genuinely high-quality
    }

    if (day.paksha === 'Shukla') {
      score += 6;
      reasons.push('Waxing Moon (Shukla Paksha)');
    }

    if (day.specialYogas.some((y) => y.kind === 'auspicious')) {
      score += 10;
      reasons.push(day.specialYogas.find((y) => y.kind === 'auspicious')!.name);
    }

    if (rule.avoidPanchak && day.panchak) {
      score -= 22;
      cautions.push('Panchak active');
    }

    if (day.bhadra.active) {
      score -= 15;
      cautions.push('Bhadra active during part of morning');
    }

    let personalStatus: MuhuratSuggestion['personalStatus'];
    if (personalProfile) {
      const pg = computePersonalGuidance(day, personalProfile);
      personalStatus = pg.tarabala.status === 'caution' || pg.chandrabala.status === 'caution'
        ? 'caution'
        : pg.tarabala.status === 'auspicious' && pg.chandrabala.status === 'auspicious'
        ? 'auspicious'
        : 'neutral';
      if (personalStatus === 'auspicious') {
        score += 12;
        reasons.push(`Personal ${pg.tarabala.name} Tara & favorable Moon house ${pg.chandrabala.house}`);
      } else if (personalStatus === 'caution') {
        score -= 14;
        cautions.push(`Check personal ${pg.tarabala.name} Tara / Moon house ${pg.chandrabala.house}`);
      }
    }

    score = Math.max(10, Math.min(99, score));
    const abhijit = day.muhurats.find((m) => m.id === 'abhijit-muhurta');
    const amrit = day.muhurats.find((m) => m.id === 'amrit-kaal');
    const bestWin =
      abhijit && abhijit.kind === 'auspicious'
        ? { label: 'Abhijit Muhurta', startTime: abhijit.startTime, endTime: abhijit.endTime }
        : amrit
        ? { label: 'Amrit Kaal', startTime: amrit.startTime, endTime: amrit.endTime }
        : { label: 'Morning Shubh Window', startTime: day.sunrise, endTime: new Date(day.sunrise.getTime() + 90 * 60000) };

    suggestions.push({
      dateKey,
      weekday: day.vara.name,
      tithiName: day.tithi.name,
      nakshatraName: day.nakshatra.name,
      score,
      bestWindow: bestWin,
      reasons,
      cautions,
      personalStatus,
    });
  }

  return suggestions.sort((a, b) => b.score - a.score || a.dateKey.localeCompare(b.dateKey)).slice(0, 24);
}
