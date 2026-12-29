import { EKADASHI_NAMES, LUNAR_MONTHS, RASHI_META } from './constants';
import {
  addDaysToDateKey,
  findAngleCrossing,
  getDateKeyInTimezone,
  getRiseSetForDay,
  getSunSiderealLon,
  getTithiAngle,
  localDateTimeToUtc,
} from './ephemeris';
import { computeLunarMonthInfo } from './panchang';
import type { FestivalEvent, Location, PanchangOptions } from './types';
import { DEFAULT_PANCHANG_OPTIONS } from './types';

function tithiIndexAt(date: Date): number {
  return Math.floor(getTithiAngle(date) / 12) % 30;
}

const SANKRANTI_LABELS: Record<number, { name: string; sanskrit: string; desc: string }> = {
  0: { name: 'Mesha Sankranti / Baisakhi / Vishu', sanskrit: 'मेष संक्रान्ति', desc: 'Solar New Year celebrated across Punjab, Kerala, Tamil Nadu, and Bengal.' },
  9: { name: 'Makar Sankranti / Pongal / Uttarayan', sanskrit: 'मकर संक्रान्ति', desc: 'Sun enters Capricorn (Makara); auspicious harvest festival marking lengthening days.' },
  3: { name: 'Karka Sankranti (Dakshinayana)', sanskrit: 'कर्क संक्रान्ति', desc: 'Sun enters Cancer; beginning of the southward solar journey (Dakshinayana).' },
  6: { name: 'Tula Sankranti', sanskrit: 'तुला संक्रान्ति', desc: 'Sun enters Libra; sacred bath and harvest observance (Kaveri Sankramana).' },
};

const yearCache = new Map<string, FestivalEvent[]>();

/**
 * Dynamically computes all major Hindu festivals, Ekadashis (with Smarta/Vaishnava Nirnaya
 * & exact Dwadashi Parana windows), Pradosh, Sankashti, Purnima, Amavasya, and Sankrantis
 * for any Gregorian year and any global city.
 */
export function computeYearFestivals(
  year: number,
  location: Location,
  optionsInput?: Partial<PanchangOptions>
): FestivalEvent[] {
  const options: PanchangOptions = {
    ...DEFAULT_PANCHANG_OPTIONS,
    calendarSystem: location.defaultCalendarSystem,
    ...optionsInput,
  };

  const cacheKey = `${year}|${location.id}|${location.lat.toFixed(2)}|${location.lon.toFixed(2)}|${options.sampradaya}|${options.ayanamsa}`;
  const cached = yearCache.get(cacheKey);
  if (cached) return cached;

  const events: FestivalEvent[] = [];
  const addedKeys = new Set<string>();
  const addedAnnualMajorIds = new Set<string>();

  const pushUnique = (ev: FestivalEvent) => {
    // Prevent duplicate annual major festivals when a Tithi spans two days
    if (
      ev.category === 'major' &&
      !ev.id.startsWith('sankranti-') &&
      !ev.id.startsWith('sankashti-')
    ) {
      if (addedAnnualMajorIds.has(ev.id)) return;
      addedAnnualMajorIds.add(ev.id);
    }
    const key = `${ev.id}|${ev.dateKey}`;
    if (!addedKeys.has(key)) {
      addedKeys.add(key);
      events.push(ev);
    }
  };

  const totalDays =
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;

  // Step through every civil day in the year
  let prevEkadashiSmartaKey = '';
  const fallbackMajor = new Map<string, FestivalEvent>();
  const saveFallback = (ev: FestivalEvent) => {
    if (!fallbackMajor.has(ev.id)) fallbackMajor.set(ev.id, ev);
  };
  for (let i = 0; i < totalDays; i++) {
    const dateKey = addDaysToDateKey(`${year}-01-01`, i);
    const { sunrise, sunset, nextSunrise, moonrise } = getRiseSetForDay(dateKey, location);
    const arunodaya = new Date(sunrise.getTime() - 96 * 60000);
    const madhyahna = new Date(sunrise.getTime() + (sunset.getTime() - sunrise.getTime()) * 0.5);
    const aparahna = new Date(sunrise.getTime() + (sunset.getTime() - sunrise.getTime()) * 0.7);
    const pradosh = new Date(sunset.getTime() + 45 * 60000);
    const nishita = new Date(sunset.getTime() + (nextSunrise.getTime() - sunset.getTime()) / 2);

    const tSunrise = tithiIndexAt(sunrise);
    const tArunodaya = tithiIndexAt(arunodaya);
    const tMadhyahna = tithiIndexAt(madhyahna);
    const tAparahna = tithiIndexAt(aparahna);
    const tPradosh = tithiIndexAt(pradosh);
    const tNishita = tithiIndexAt(nishita);
    const tMoonrise = moonrise ? tithiIndexAt(moonrise) : tPradosh;

    const lunar = computeLunarMonthInfo(sunrise, tSunrise, {
      ...options,
      calendarSystem: 'amanta', // Canonical shastric festival month uses Amanta numbering
    });
    const amantaMonth = LUNAR_MONTHS[lunar.amantaIndex].name;
    const isShukla = tSunrise < 15;
    const paksha = isShukla ? 'Shukla' : 'Krishna';

    const matchesMonthAndTithi = (targetMonth: string, targetTithiIdx: number): boolean => {
      if (tSunrise === targetTithiIdx) {
        return amantaMonth === targetMonth && !lunar.isAdhika;
      }
      if (tMadhyahna === targetTithiIdx) {
        const mLunar = computeLunarMonthInfo(madhyahna, targetTithiIdx, {
          ...options,
          calendarSystem: 'amanta',
        });
        return LUNAR_MONTHS[mLunar.amantaIndex].name === targetMonth && !mLunar.isAdhika;
      }
      return false;
    };

    // Check Sun Rashi crossing (Sankranti) on this civil day
    const localStart = localDateTimeToUtc(dateKey, '00:00', location.ianaTimezone);
    const localEnd = localDateTimeToUtc(addDaysToDateKey(dateKey, 1), '00:00', location.ianaTimezone);
    const rashiStart = Math.floor(getSunSiderealLon(localStart, options.ayanamsa) / 30) % 12;
    const rashiEnd = Math.floor(getSunSiderealLon(localEnd, options.ayanamsa) / 30) % 12;
    if (rashiStart !== rashiEnd) {
      const meta = SANKRANTI_LABELS[rashiEnd];
      const isMajor = rashiEnd === 9 || rashiEnd === 0;
      pushUnique({
        id: `sankranti-${rashiEnd}`,
        name: meta ? meta.name : `${RASHI_META[rashiEnd].short} Sankranti`,
        sanskrit: meta ? meta.sanskrit : `${RASHI_META[rashiEnd].sanskrit} संक्रान्ति`,
        dateKey,
        category: isMajor ? 'major' : 'sankranti',
        description: meta
          ? meta.desc
          : `Sun transits into ${RASHI_META[rashiEnd].name}. Auspicious for charity and Surya prayers.`,
        nirnayaNote: `Solar ingress (Sankranti) into ${RASHI_META[rashiEnd].short} occurs on this local date.`,
      });
    }

    // ---- Ekadashi (Smarta vs Vaishnava Nirnaya + Parana window) ----
    const isEkadashiAtSunrise = tSunrise === 10 || tSunrise === 25;
    const hasDashamiViddha = tArunodaya === 9 || tArunodaya === 24;
    if (isEkadashiAtSunrise && !lunar.isAdhika) {
      const ekKey = `${amantaMonth}-${paksha}`;
      const ekName = EKADASHI_NAMES[ekKey] ?? `${amantaMonth} ${paksha} Ekadashi`;
      const isVaishnavaSkip = options.sampradaya === 'vaishnava' && hasDashamiViddha;

      const obsDateKey = isVaishnavaSkip ? addDaysToDateKey(dateKey, 1) : dateKey;
      if (obsDateKey !== prevEkadashiSmartaKey) {
        prevEkadashiSmartaKey = obsDateKey;
        const nextDay = getRiseSetForDay(addDaysToDateKey(obsDateKey, 1), location);
        // Parana window: next morning after sunrise & after Hari Vasara (1/4 of Dwadashi)
        const dwadashiIdx = (tSunrise + 1) % 30;
        const dwadashiStart = findAngleCrossing(
          getTithiAngle,
          dwadashiIdx * 12,
          'forward',
          sunrise,
          30,
          20
        );
        const dwadashiEnd = findAngleCrossing(
          getTithiAngle,
          ((dwadashiIdx + 1) % 30) * 12,
          'forward',
          dwadashiStart,
          30,
          20
        );
        const hariVasaraEnd = new Date(
          dwadashiStart.getTime() + (dwadashiEnd.getTime() - dwadashiStart.getTime()) * 0.25
        );
        const srNextMs = nextDay.sunrise.getTime();
        const hvMs = hariVasaraEnd.getTime();
        const dwEndMs = dwadashiEnd.getTime();

        // Standard Dharmasindhu / Drik rule: break fast after sunrise & Hari Vasara, before Dwadashi ends
        let paranaStartMs = Math.max(srNextMs, hvMs < dwEndMs - 10 * 60000 ? hvMs : srNextMs);
        let paranaEndMs: number;
        if (dwEndMs > paranaStartMs + 15 * 60000) {
          const idealEnd = Math.max(srNextMs + 150 * 60000, paranaStartMs + 120 * 60000);
          paranaEndMs = Math.min(idealEnd, dwEndMs);
        } else {
          // Rare Dwadashi-kshaya / early end edge case: morning break-fast window
          paranaStartMs = srNextMs;
          paranaEndMs = srNextMs + 120 * 60000;
        }
        const paranaStart = new Date(paranaStartMs);
        const paranaEnd = new Date(paranaEndMs);

        pushUnique({
          id: `ekadashi-${ekKey.toLowerCase()}`,
          name: ekName,
          sanskrit: 'एकादशी व्रत',
          dateKey: obsDateKey,
          category: 'ekadashi',
          description: `Sacred ${paksha} Paksha fasting day dedicated to Lord Vishnu for clarity and devotion.`,
          nirnayaNote: hasDashamiViddha
            ? 'Dashami Viddha present at Arunodaya: Smarta observes today; Vaishnava observes the next (shuddha) day.'
            : 'Shuddha Ekadashi (free from Dashami Viddha at Arunodaya)—same date for Smarta & Vaishnava.',
          sampradayaNote: hasDashamiViddha
            ? `Showing ${options.sampradaya === 'vaishnava' ? 'Vaishnava' : 'Smarta'} observance`
            : 'Smarta & Vaishnava aligned',
          paranaWindow: { start: paranaStart, end: paranaEnd },
        });
      }
    }

    // ---- Purnima & Amavasya ----
    if (tSunrise === 14) {
      let specialPurnima = `${lunar.displayIndex !== undefined ? LUNAR_MONTHS[lunar.amantaIndex].name : amantaMonth} Purnima`;
      let cat: FestivalEvent['category'] = 'lunar';
      let desc = 'Full Moon day for Satyanarayan Puja, gratitude, and quiet meditation.';
      if (amantaMonth === 'Ashadha' && !lunar.isAdhika) {
        specialPurnima = 'Guru Purnima';
        cat = 'major';
        desc = 'Honoring spiritual teachers, mentors, and Maharshi Vyasa on the sacred Ashadha Full Moon.';
      } else if (amantaMonth === 'Shravana' && !lunar.isAdhika) {
        specialPurnima = 'Raksha Bandhan (Shravani Purnima)';
        cat = 'major';
        desc = 'Celebration of the sacred bond of protection and love between siblings (check Bhadra-free window).';
      } else if (amantaMonth === 'Phalguna' && !lunar.isAdhika) {
        specialPurnima = 'Holika Dahan / Phalguna Purnima';
        cat = 'major';
        desc = 'Sacred bonfire symbolizing the triumph of devotion and goodness; followed by Holi (Dhulandi).';
      } else if (amantaMonth === 'Chaitra' && !lunar.isAdhika) {
        specialPurnima = 'Hanuman Jayanti (Chaitra Purnima)';
        cat = 'major';
        desc = 'Birth celebration of Lord Hanuman—devotion, strength, and selfless service.';
      } else if (amantaMonth === 'Kartika' && !lunar.isAdhika) {
        specialPurnima = 'Kartika Purnima (Dev Deepawali)';
        cat = 'major';
        desc = 'Festival of sacred lamps honoring Shiva’s victory and illuminating ghats and homes.';
      }
      pushUnique({
        id: cat === 'major' ? `purnima-major-${amantaMonth}` : `purnima-${dateKey}`,
        name: specialPurnima,
        sanskrit: 'पूर्णिमा',
        dateKey,
        category: cat,
        description: desc,
        nirnayaNote: 'Udaya Purnima prevailing at local sunrise.',
      });
    }

    if (tSunrise === 29) {
      pushUnique({
        id: `amavasya-${dateKey}`,
        name: `${amantaMonth} Amavasya`,
        sanskrit: 'अमावस्या',
        dateKey,
        category: 'lunar',
        description:
          amantaMonth === 'Bhadrapada'
            ? 'Sarva Pitru Amavasya—culmination of Pitru Paksha for honoring ancestors.'
            : 'New Moon day for ancestral remembrance (Tarpan), charity, and resetting intentions.',
        nirnayaNote: 'Udaya Amavasya prevailing at local sunrise.',
      });
    }

    // ---- Pradosh Vrat (Trayodashi at Pradosh Kaal) ----
    if (tPradosh === 12 || tPradosh === 27) {
      pushUnique({
        id: `pradosh-${dateKey}`,
        name: `${tPradosh === 12 ? 'Shukla' : 'Krishna'} Pradosh Vrat`,
        sanskrit: 'प्रदोष व्रत',
        dateKey,
        category: 'vrat',
        description: 'Twilight fast and evening worship of Lord Shiva and Goddess Parvati.',
        nirnayaNote: 'Trayodashi prevails during local Pradosh Kaal after sunset.',
      });
    }

    // ---- Sankashti Chaturthi (Krishna Chaturthi at Moonrise) ----
    // Karwa Chauth is Kartika Krishna 4 (Purnimanta) = Ashwin Krishna 4 (Amanta)
    if (tMoonrise === 18) {
      const isKarwaChauth = amantaMonth === 'Ashwin' && !lunar.isAdhika;
      pushUnique({
        id: isKarwaChauth ? 'karwa-chauth' : `sankashti-${dateKey}`,
        name: isKarwaChauth ? 'Karwa Chauth / Sankashti Chaturthi' : 'Sankashti Chaturthi',
        sanskrit: isKarwaChauth ? 'करवा चौथ' : 'संकष्टी चतुर्थी',
        dateKey,
        category: isKarwaChauth ? 'major' : 'vrat',
        description: isKarwaChauth
          ? 'Daylong fast for spousal wellbeing, broken upon offering Arghya to the rising Moon.'
          : 'Monthly evening fast honoring Lord Ganesha, broken after sighting the Moon.',
        nirnayaNote: 'Krishna Chaturthi prevailing at local Moonrise.',
        moonriseTime: moonrise ?? undefined,
      });
    } else if (
      amantaMonth === 'Ashwin' &&
      !lunar.isAdhika &&
      (tSunrise === 18 || tMadhyahna === 18 || tPradosh === 18)
    ) {
      // Kshaya / early-ending Krishna Chaturthi fallback (e.g. ends shortly before moonrise)
      saveFallback({
        id: 'karwa-chauth',
        name: 'Karwa Chauth / Sankashti Chaturthi',
        sanskrit: 'करवा चौथ',
        dateKey,
        category: 'major',
        description: 'Daylong fast for spousal wellbeing, broken upon offering Arghya to the rising Moon.',
        nirnayaNote: 'Ashwin (Kartika Purnimanta) Krishna Chaturthi prevails during the day (ends before moonrise).',
        moonriseTime: moonrise ?? undefined,
      });
    }

    // ---- Kshaya-safe Ugadi / Gudi Padwa / Chaitra Navaratri Day 1 ----
    if (matchesMonthAndTithi('Chaitra', 0)) {
      pushUnique({
        id: 'ugadi-gudi-padwa',
        name: 'Chaitra Navaratri · Ugadi / Gudi Padwa',
        sanskrit: 'गुड़ी पड़वा / उगादि',
        dateKey,
        category: 'major',
        description: 'Traditional Lunar New Year and first day of spring Navaratri (Ghatasthapana).',
        nirnayaNote:
          tSunrise === 0
            ? 'Chaitra Shukla Pratipada prevailing at local sunrise.'
            : 'Chaitra Shukla Pratipada (Kshaya/midday rule) prevailing during local day.',
      });
    }

    // ---- Kshaya-safe Sharad Navaratri Begins (Ashwin Shukla 1) ----
    if (matchesMonthAndTithi('Ashwin', 0)) {
      pushUnique({
        id: 'sharad-navaratri',
        name: 'Sharad Navaratri Begins',
        sanskrit: 'शरद नवरात्रि',
        dateKey,
        category: 'major',
        description: 'Nine sacred nights celebrating Goddess Durga and the victory of light.',
        nirnayaNote:
          tSunrise === 0
            ? 'Ashwin Shukla Pratipada prevailing at local sunrise.'
            : 'Ashwin Shukla Pratipada (Kshaya/midday rule) prevailing during local day.',
      });
    }

    // ---- Kshaya-safe Annual Shukla Major Festivals ----
    if (matchesMonthAndTithi('Magha', 4)) {
      pushUnique({
        id: 'basant-panchami',
        name: 'Basant Panchami (Saraswati Puja)',
        sanskrit: 'वसन्त पञ्चमी',
        dateKey,
        category: 'major',
        description: 'Festival of wisdom, music, learning, and the arrival of spring.',
        nirnayaNote: 'Magha Shukla Panchami prevailing at sunrise / Purvahna.',
      });
    }

    if (matchesMonthAndTithi('Vaishakha', 2)) {
      pushUnique({
        id: 'akshaya-tritiya',
        name: 'Akshaya Tritiya',
        sanskrit: 'अक्षय तृतीया',
        dateKey,
        category: 'major',
        description: 'Self-auspicious day (Swayam Siddha Muhurat) for charity, gold, and lasting starts.',
        nirnayaNote: 'Vaishakha Shukla Tritiya prevailing at local morning.',
      });
    }

    if (matchesMonthAndTithi('Shravana', 4)) {
      pushUnique({
        id: 'nag-panchami',
        name: 'Nag Panchami',
        sanskrit: 'नाग पञ्चमी',
        dateKey,
        category: 'major',
        description: 'Traditional worship honoring the serpent deities and ecological balance.',
        nirnayaNote: 'Shravana Shukla Panchami prevailing at local sunrise / midday.',
      });
    }

    if (matchesMonthAndTithi('Ashwin', 7)) {
      pushUnique({
        id: 'durga-ashtami',
        name: 'Maha Ashtami (Durga Ashtami)',
        sanskrit: 'महा अष्टमी',
        dateKey,
        category: 'major',
        description: 'Sacred eighth day of Sharad Navaratri honoring Mahagauri and Kanya Puja.',
        nirnayaNote: 'Ashwin Shukla Ashtami prevailing at sunrise / midday.',
      });
    }

    if (matchesMonthAndTithi('Kartika', 0)) {
      pushUnique({
        id: 'govardhan-puja',
        name: 'Govardhan Puja (Annakut)',
        sanskrit: 'गोवर्धन पूजा',
        dateKey,
        category: 'major',
        description: 'Gratitude to nature, sacred food offerings, and Gujarati New Year (Bestu Varas).',
        nirnayaNote: 'Kartika Shukla Pratipada prevailing at local sunrise / midday.',
      });
    }

    if (matchesMonthAndTithi('Kartika', 1)) {
      pushUnique({
        id: 'bhai-dooj',
        name: 'Bhai Dooj (Yama Dwitiya)',
        sanskrit: 'भाई दूज',
        dateKey,
        category: 'major',
        description: 'Celebrating the sacred affection and prayers between brothers and sisters.',
        nirnayaNote: 'Kartika Shukla Dwitiya.',
      });
    }

    if (matchesMonthAndTithi('Margashirsha', 10)) {
      pushUnique({
        id: 'geeta-jayanti',
        name: 'Geeta Jayanti',
        sanskrit: 'गीता जयन्ती',
        dateKey,
        category: 'major',
        description: 'Sacred anniversary of the Bhagavad Gita revealed on Mokshada Ekadashi.',
        nirnayaNote: 'Margashirsha Shukla Ekadashi.',
      });
    }

    // ---- Major Annual Lunar Festivals (Kaal-specific rules) ----
    if (!lunar.isAdhika) {
      // Maha Shivaratri (Magha Krishna 14 in Amanta / Phalguna Krishna 14 in Purnimanta at Nishita Kaal)
      if (amantaMonth === 'Magha' && tNishita === 28) {
        pushUnique({
          id: 'maha-shivaratri',
          name: 'Maha Shivaratri',
          sanskrit: 'महाशिवरात्रि',
          dateKey,
          category: 'major',
          description: 'The great night of Lord Shiva—vigil, Rudrabhisheka, and inner stillness.',
          nirnayaNote: 'Krishna Chaturdashi prevailing at local Nishita Kaal (solar midnight).',
        });
      }

      // Holi / Dhulandi (Phalguna Krishna 1 in Amanta / Chaitra Krishna 1 in Purnimanta) — Kshaya-safe
      if (matchesMonthAndTithi('Phalguna', 15)) {
        pushUnique({
          id: 'holi-dhulandi',
          name: 'Holi (Rangwali / Dhulandi)',
          sanskrit: 'होली',
          dateKey,
          category: 'major',
          description: 'Joyous festival of colors celebrating spring, forgiveness, and community.',
          nirnayaNote: 'Observed on Krishna Pratipada following Holika Dahan.',
        });
      }

      // Ram Navami (Chaitra Shukla 9 at Madhyahna Kaal)
      if (amantaMonth === 'Chaitra' && tMadhyahna === 8) {
        pushUnique({
          id: 'ram-navami',
          name: 'Rama Navami',
          sanskrit: 'राम नवमी',
          dateKey,
          category: 'major',
          description: 'Celebration of Lord Rama’s birth at solar noon (Madhyahna Kaal).',
          nirnayaNote: 'Chaitra Shukla Navami prevailing at local Madhyahna.',
        });
      } else if (amantaMonth === 'Chaitra' && (tSunrise === 8 || tAparahna === 8)) {
        saveFallback({
          id: 'ram-navami',
          name: 'Rama Navami',
          sanskrit: 'राम नवमी',
          dateKey,
          category: 'major',
          description: 'Celebration of Lord Rama’s birth at solar noon (Madhyahna Kaal).',
          nirnayaNote: 'Chaitra Shukla Navami (tight boundary / sunrise-afternoon fallback).',
        });
      }

      // Krishna Janmashtami (Shravana Krishna 8 in Amanta / Bhadrapada Krishna 8 in Purnimanta at Nishita Kaal)
      if (amantaMonth === 'Shravana' && tNishita === 22) {
        pushUnique({
          id: 'janmashtami',
          name: 'Krishna Janmashtami',
          sanskrit: 'कृष्ण जन्माष्टमी',
          dateKey,
          category: 'major',
          description: 'Midnight birth celebration of Lord Krishna with fasting, bhajans, and joy.',
          nirnayaNote: 'Krishna Ashtami prevailing at local Nishita Kaal.',
        });
      }

      // Ganesh Chaturthi (Bhadrapada Shukla 4 at Madhyahna Vyapini)
      if (amantaMonth === 'Bhadrapada' && tMadhyahna === 3) {
        pushUnique({
          id: 'ganesh-chaturthi',
          name: 'Ganesh Chaturthi',
          sanskrit: 'गणेश चतुर्थी',
          dateKey,
          category: 'major',
          description: 'Welcoming Lord Ganesha—remover of obstacles and patron of wisdom.',
          nirnayaNote: 'Bhadrapada Shukla Chaturthi prevailing at local Madhyahna.',
        });
      }

      // Vijayadashami / Dussehra (Ashwin Shukla 10 at Aparahna Vyapini)
      if (amantaMonth === 'Ashwin' && tAparahna === 9) {
        pushUnique({
          id: 'vijayadashami',
          name: 'Vijayadashami (Dussehra)',
          sanskrit: 'विजयादशमी',
          dateKey,
          category: 'major',
          description: 'Triumph of Dharma over Adharma; auspicious day for learning and new ventures.',
          nirnayaNote: 'Ashwin Shukla Dashami prevailing during local Aparahna.',
        });
      }

      // Dhanteras (Kartika Krishna 13 in Purnimanta = Ashwin Krishna 13 in Amanta at Pradosh)
      if (amantaMonth === 'Ashwin' && tPradosh === 27) {
        pushUnique({
          id: 'dhanteras',
          name: 'Dhanteras (Dhanatrayodashi)',
          sanskrit: 'धनतेरस',
          dateKey,
          category: 'major',
          description: 'First day of Deepawali honoring Dhanvantari (health) and Goddess Lakshmi.',
          nirnayaNote: 'Krishna Trayodashi (Kartika Purnimanta / Ashwin Amanta) prevailing at local Pradosh Kaal.',
        });
      } else if (amantaMonth === 'Ashwin' && (tSunrise === 27 || tMadhyahna === 27 || tAparahna === 27)) {
        saveFallback({
          id: 'dhanteras',
          name: 'Dhanteras (Dhanatrayodashi)',
          sanskrit: 'धनतेरस',
          dateKey,
          category: 'major',
          description: 'First day of Deepawali honoring Dhanvantari (health) and Goddess Lakshmi.',
          nirnayaNote: 'Krishna Trayodashi (Kartika Purnimanta / Ashwin Amanta) prevailing during the day.',
        });
      }

      // Diwali (Kartika Amavasya in Purnimanta = Ashwin Amavasya in Amanta at Pradosh Kaal)
      if (amantaMonth === 'Ashwin' && tPradosh === 29) {
        pushUnique({
          id: 'diwali',
          name: 'Diwali (Lakshmi Puja)',
          sanskrit: 'दीपावली',
          dateKey,
          category: 'major',
          description: 'Festival of Lights—Lakshmi-Ganesha Puja during local Pradosh Kaal.',
          nirnayaNote: 'Amavasya (Kartika Purnimanta / Ashwin Amanta) prevailing during local Pradosh Kaal.',
        });
      } else if (amantaMonth === 'Ashwin' && (tSunrise === 29 || tMadhyahna === 29 || tAparahna === 29)) {
        saveFallback({
          id: 'diwali',
          name: 'Diwali (Lakshmi Puja)',
          sanskrit: 'दीपावली',
          dateKey,
          category: 'major',
          description: 'Festival of Lights—Lakshmi-Ganesha Puja during local Pradosh Kaal.',
          nirnayaNote: 'Amavasya (Kartika Purnimanta / Ashwin Amanta) prevailing during the day.',
        });
      }
    }
  }

  // Include any Kshaya / tight-boundary fallbacks whose primary Kaal was skipped
  for (const [id, ev] of fallbackMajor.entries()) {
    if (!addedAnnualMajorIds.has(id)) {
      pushUnique(ev);
    }
  }

  // Filter strictly to events whose dateKey falls in `year`
  const filtered = events
    .filter((e) => e.dateKey.startsWith(`${year}-`))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  yearCache.set(cacheKey, filtered);
  return filtered;
}

export function getFestivalsForDate(
  dateKey: string,
  location: Location,
  optionsInput?: Partial<PanchangOptions>
): FestivalEvent[] {
  const year = Number(dateKey.slice(0, 4));
  return computeYearFestivals(year, location, optionsInput).filter((e) => e.dateKey === dateKey);
}

export function getUpcomingFestivals(
  fromDate: Date,
  location: Location,
  optionsInput?: Partial<PanchangOptions>,
  limit = 5
): FestivalEvent[] {
  const fromKey = getDateKeyInTimezone(fromDate, location.ianaTimezone);
  const year = Number(fromKey.slice(0, 4));
  const combined = [
    ...computeYearFestivals(year, location, optionsInput),
    ...computeYearFestivals(year + 1, location, optionsInput),
  ];
  return combined.filter((e) => e.dateKey >= fromKey).slice(0, limit);
}
