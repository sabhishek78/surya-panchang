import * as Astronomy from 'astronomy-engine';
import { getAscendantSiderealLon, getAyanamsaDeg, getBodyTropicalLonECT, normalizeDeg, wrapSignedDeg } from './ayanamsa';
import { addDaysToDateKey } from './ephemeris';
import { computePanchangDay, computePanchakaMod9 } from './panchang';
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
  requireNoGuruShukraAsta?: boolean;
  avoidKharmas?: boolean;
  avoidChaturmasa?: boolean;
}

const INTENT_RULES: Record<MuhuratIntent, IntentRule> = {
  'griha-pravesh': {
    label: 'Griha Pravesh (Housewarming)',
    goodWeekdays: [1, 3, 4, 5],
    goodNakshatras: [3, 4, 11, 16, 20, 25, 26],
    avoidPanchak: true,
    avoidTuesday: true,
    requireNoGuruShukraAsta: true,
    avoidKharmas: true,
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
    avoidKharmas: true,
  },
  property: {
    label: 'Property & Real Estate',
    goodWeekdays: [1, 3, 4, 5],
    goodNakshatras: [3, 4, 7, 11, 12, 16, 20, 21, 25, 26],
    avoidPanchak: true,
    avoidKharmas: true,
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
    requireNoGuruShukraAsta: true,
    avoidKharmas: true,
    avoidChaturmasa: true,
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

function checkGuruShukraAsta(date: Date, ayanamsa: 'lahiri' | 'raman' | 'kp'): { guruAsta: boolean; shukraAsta: boolean } {
  const ay = getAyanamsaDeg(date, ayanamsa);
  const sun = normalizeDeg(getBodyTropicalLonECT(Astronomy.Body.Sun, date) - ay);
  const jup = normalizeDeg(getBodyTropicalLonECT(Astronomy.Body.Jupiter, date) - ay);
  const ven = normalizeDeg(getBodyTropicalLonECT(Astronomy.Body.Venus, date) - ay);

  const venBefore = normalizeDeg(
    getBodyTropicalLonECT(Astronomy.Body.Venus, new Date(date.getTime() - 6 * 3600000)) - ay
  );
  const venAfter = normalizeDeg(
    getBodyTropicalLonECT(Astronomy.Body.Venus, new Date(date.getTime() + 6 * 3600000)) - ay
  );
  const venRetro = wrapSignedDeg(venAfter - venBefore) < 0;

  return {
    guruAsta: Math.abs(wrapSignedDeg(jup - sun)) <= 11,
    shukraAsta: Math.abs(wrapSignedDeg(ven - sun)) <= (venRetro ? 8 : 10),
  };
}

function isChaturmasa(amantaMonthIdx: number, tithiIdx: number): boolean {
  // Ashadha(3) Shukla 11 (tithi 10) through Kartika(7) Shukla 10 (tithi 9)
  if (amantaMonthIdx === 3 && tithiIdx >= 10) return true;
  if (amantaMonthIdx === 4 || amantaMonthIdx === 5 || amantaMonthIdx === 6) return true;
  if (amantaMonthIdx === 7 && tithiIdx <= 9) return true;
  return false;
}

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

    if (RIKTA_TITHIS.includes(day.tithi.index)) continue;
    if (!rule.goodNakshatras.includes(day.nakshatra.index)) continue;

    let score = 45;
    const reasons: string[] = [];
    const cautions: string[] = [];
    let disqualificationNote: string | undefined;

    // Classical major-samskara disqualifiers
    if (rule.avoidKharmas && (day.sunRashi.index === 8 || day.sunRashi.index === 11 || day.lunarMonth.isAdhika)) {
      disqualificationNote = day.lunarMonth.isAdhika
        ? 'Adhika Masa (Malamas) — traditionally avoided for major samskaras.'
        : `Kharmas (Sun in ${day.sunRashi.name.split(' ')[0]}) — traditionally avoided for major auspicious ceremonies.`;
      score -= 38;
      cautions.push(disqualificationNote);
    }

    if (rule.avoidChaturmasa && isChaturmasa(day.lunarMonth.amantaIndex, day.tithi.index)) {
      const note = 'Chaturmasa (Devshayani–Dev Uthani) — Vivah is traditionally paused.';
      disqualificationNote = disqualificationNote ? `${disqualificationNote} ${note}` : note;
      score -= 40;
      cautions.push(note);
    }

    if (rule.requireNoGuruShukraAsta) {
      const { guruAsta, shukraAsta } = checkGuruShukraAsta(day.sunrise, day.options.ayanamsa);
      if (guruAsta || shukraAsta) {
        const who = [guruAsta ? 'Guru (Jupiter)' : '', shukraAsta ? 'Shukra (Venus)' : '']
          .filter(Boolean)
          .join(' & ');
        const note = `${who} Asta (combust) — traditionally avoided for ${rule.label}.`;
        disqualificationNote = disqualificationNote ? `${disqualificationNote} ${note}` : note;
        score -= 35;
        cautions.push(note);
      }
    }

    if (rule.goodWeekdays.includes(day.weekdayIndex)) {
      score += 14;
      reasons.push(`Favorable weekday (${day.vara.name})`);
    } else if (rule.avoidTuesday && day.weekdayIndex === 2) {
      cautions.push('Tuesday traditionally avoided for this intent');
      score -= 18;
    }

    reasons.push(`${day.nakshatra.name} Nakshatra strongly suits ${rule.label}`);
    score += 24;

    if (day.paksha === 'Shukla') {
      score += 6;
      reasons.push('Waxing Moon (Shukla Paksha)');
    }

    if (day.specialYogas.some((y) => y.kind === 'auspicious')) {
      score += 10;
      reasons.push(day.specialYogas.find((y) => y.kind === 'auspicious')!.name);
    }

    if (rule.avoidPanchak && day.panchak) {
      score -= 20;
      cautions.push('Moon Panchak (Dhanishta–Revati) active');
    }

    // Only penalize Bhadra when residing on Prithvi (Mrityu Loka)
    if (day.bhadra.active && day.bhadra.loka === 'prithvi') {
      score -= 15;
      cautions.push('Bhadra on Prithvi Loka active — verify Bhadra-free time');
    }

    const abhijit = day.muhurats.find((m) => m.id === 'abhijit-muhurta');
    const amrit = day.muhurats.find((m) => m.id === 'amrit-kaal');
    const bestWin =
      abhijit && abhijit.kind === 'auspicious'
        ? { label: 'Abhijit Muhurta', startTime: abhijit.startTime, endTime: abhijit.endTime }
        : amrit
        ? { label: 'Amrit Kaal', startTime: amrit.startTime, endTime: amrit.endTime }
        : { label: 'Morning Shubh Window', startTime: day.sunrise, endTime: new Date(day.sunrise.getTime() + 90 * 60000) };

    // Classical Panchaka Rahita (mod 9) at the recommended window's Lagna
    const winLagnaLon = getAscendantSiderealLon(
      bestWin.startTime,
      location.lat,
      location.lon,
      day.options.ayanamsa
    );
    const winLagnaRashi1 = (Math.floor(winLagnaLon / 30) % 12) + 1;
    const p9 = computePanchakaMod9(
      day.tithi.index + 1,
      day.weekdayIndex,
      day.nakshatra.index + 1,
      winLagnaRashi1
    );
    if (p9.status === 'safe') {
      score += 6;
      reasons.push(`Panchaka Rahita (mod 9 = ${p9.remainder})`);
    } else {
      score -= 10;
      cautions.push(`Panchaka mod 9: ${p9.name} (${p9.remainder}) at window Lagna`);
    }

    let personalStatus: MuhuratSuggestion['personalStatus'];
    if (personalProfile) {
      const pg = computePersonalGuidance(day, personalProfile);
      personalStatus =
        pg.tarabala.status === 'caution' || pg.chandrabala.status === 'caution'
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

    score = Math.max(5, Math.min(99, score));
    suggestions.push({
      dateKey,
      weekday: day.vara.name,
      tithiName: day.tithi.name,
      nakshatraName: day.nakshatra.name,
      score,
      bestWindow: bestWin,
      panchakaMod9: {
        remainder: p9.remainder,
        name: p9.name,
        safe: p9.status === 'safe',
      },
      disqualificationNote,
      reasons,
      cautions,
      personalStatus,
    });
  }

  return suggestions.sort((a, b) => b.score - a.score || a.dateKey.localeCompare(b.dateKey)).slice(0, 24);
}
