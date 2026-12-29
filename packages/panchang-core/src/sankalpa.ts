import * as Astronomy from 'astronomy-engine';
import { getAyanamsaDeg, getBodyTropicalLonECT, normalizeDeg } from './ayanamsa';
import { RASHI_META, TITHI_LOCATIVE_IAST, TITHI_LOCATIVE_SANSKRIT } from './constants';
import { computeKaranaAt, computeNakshatraAt, computeTithiAt, computeYogaAt } from './panchang';
import type { PanchangDay, SankalpaResult } from './types';

export interface SankalpaOptions {
  /** Exact instant to compute live Tatkalika Tithi/Nakshatra/Yoga/Karana (defaults to sunrise limbs if omitted). */
  atTime?: Date;
  gotra?: string;
  devoteeName?: string;
}

function getGeographicPhrase(day: PanchangDay): { dev: string; iast: string; en: string } {
  if (day.location.isIndia) {
    return {
      dev: `जम्बूद्वीपे भरतवर्षे भारतखण्डे ${day.location.name} नगरे`,
      iast: `jambūdvīpe bhāratavarṣe bhāratakhaṇḍe ${day.location.name} nagare`,
      en: `in Jambudwipa, Bharata Varsha, at ${day.location.name}`,
    };
  }
  const region = day.location.country;
  return {
    dev: `अस्मिन प्रदेशे ${day.location.name} (${region}) नगरे`,
    iast: `asmin pradeśe ${day.location.name} (${region}) nagare`,
    en: `in the region of ${region}, at ${day.location.name}`,
  };
}

/**
 * Auto-generates an authentic Puja Sankalpa.
 * When `opts.atTime` is supplied, uses exact live **Tatkalika** Tithi, Nakshatra, Yoga,
 * Karana, Surya Rashi, and Guru Rashi at that instant — with proper Sanskrit locative
 * (`saptamī`) vibhakti endings, Kaliyuga-gata year, and optional Gotra / Name.
 */
export function generateDailySankalpa(
  day: PanchangDay,
  opts?: SankalpaOptions
): SankalpaResult {
  const isLiveMoment = Boolean(opts?.atTime);
  const evalDate = opts?.atTime ?? day.sunrise;
  const tz = day.location.ianaTimezone;
  const ayanamsa = day.options.ayanamsa;

  const tithi = isLiveMoment ? computeTithiAt(evalDate, tz).current : day.tithi;
  const nakshatra = isLiveMoment ? computeNakshatraAt(evalDate, ayanamsa, tz).current : day.nakshatra;
  const yoga = isLiveMoment ? computeYogaAt(evalDate, ayanamsa, tz).current : day.yoga;
  const karana = isLiveMoment ? computeKaranaAt(evalDate, tz).current : day.karana;

  const ay = getAyanamsaDeg(evalDate, ayanamsa);
  const sunRashiIdx = Math.floor(normalizeDeg(getBodyTropicalLonECT(Astronomy.Body.Sun, evalDate) - ay) / 30) % 12;
  const guruRashiIdx = Math.floor(normalizeDeg(getBodyTropicalLonECT(Astronomy.Body.Jupiter, evalDate) - ay) / 30) % 12;
  const suryaMeta = RASHI_META[sunRashiIdx];
  const guruMeta = RASHI_META[guruRashiIdx];

  const paksha: 'Shukla' | 'Krishna' = tithi.index < 15 ? 'Shukla' : 'Krishna';
  const geo = getGeographicPhrase(day);
  const pakshaDev = paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण';
  const pakshaIast = paksha === 'Shukla' ? 'śukla' : 'kṛṣṇa';
  const varaShort = day.vara.sanskrit.split(' ')[0];
  const tithiLocDev = TITHI_LOCATIVE_SANSKRIT[tithi.index] ?? `${tithi.sanskrit}यां`;
  const tithiLocIast = TITHI_LOCATIVE_IAST[tithi.index] ?? `${tithi.name}`;
  const kaliYugaYear = day.shakaSamvat + 3179;

  const cleanGotra = opts?.gotra?.trim();
  const cleanName = opts?.devoteeName?.trim();
  const identityDev =
    cleanGotra || cleanName
      ? `${cleanGotra ? `${cleanGotra} गोत्रोत्पन्नः ` : ''}${cleanName ? `${cleanName} नाम्ना ` : ''}`
      : '';
  const identityIast =
    cleanGotra || cleanName
      ? `${cleanGotra ? `${cleanGotra} gotrotpannaḥ ` : ''}${cleanName ? `${cleanName} nāmnā ` : ''}`
      : '';
  const identityEn =
    cleanGotra || cleanName
      ? `(${[cleanGotra ? `${cleanGotra} Gotra` : '', cleanName || ''].filter(Boolean).join(', ')}) `
      : '';

  const devanagari =
    `ॐ विष्णुर्विष्णुर्विष्णुः। अद्य ब्रह्मणो द्वितीयपरार्धे श्रीश्वेतवाराहकल्पे वैवस्वतमन्वन्तरे ` +
    `अष्टाविंशतितमे कलियुगे प्रथमचरणे कलियुगगत वर्ष ${kaliYugaYear}, ${geo.dev}, ` +
    `विक्रम संवत् ${day.vikramSamvat} शालिवाहन शाके ${day.shakaSamvat} ` +
    `${day.samvatsara.sanskrit} नाम संवत्सरे, ${day.ayana.sanskrit}, ${day.ritu.sanskrit}, ` +
    `${day.lunarMonth.sanskrit} मासे, ${pakshaDev} पक्षे, ` +
    `${tithiLocDev} शुभपुण्यतिथौ, ${varaShort} वासरे, ` +
    `${nakshatra.sanskrit} नक्षत्रे, ${yoga.sanskrit} योगे, ` +
    `${karana.sanskrit} करणे, ${suryaMeta.sanskrit} स्थिते सूर्ये, ${guruMeta.sanskrit} स्थिते देवगुरौ — ` +
    `एवं गुणविशेषण विशिष्टायां शुभपुण्यतिथौ ${identityDev}मम आत्मनः श्रुतिस्मृतिपुराणोक्त फलप्राप्त्यर्थं भगवत्प्रीत्यर्थं पूजां करिष्ये।`;

  const iast =
    `Om Viṣṇur Viṣṇur Viṣṇuḥ. Adya brahmaṇo dvitīyaparārdhe śrī-śvetavārāhakalpe vaivasvata-manvantare ` +
    `aṣṭāviṁśatitame kaliyuge prathama-caraṇe, Kaliyuga-gata ${kaliYugaYear}, ${geo.iast}, ` +
    `Vikrama Saṁvat ${day.vikramSamvat}, Śaka ${day.shakaSamvat}, ` +
    `${day.samvatsara.name} nāma saṁvatsare, ${day.ayana.name}, ${day.ritu.name} ṛtau, ` +
    `${day.lunarMonth.name} māse, ${pakshaIast} pakṣe, ` +
    `${tithiLocIast} śubhapuṇyatithau, ${day.vara.name} vāsare, ` +
    `${nakshatra.name} nakṣatre, ${yoga.name} yoge, ` +
    `${karana.name} karaṇe, ${suryaMeta.short} sthite sūrye, ${guruMeta.short} sthite devagurau — ` +
    `evaṁ guṇaviśeṣaṇa viśiṣṭāyāṁ śubhapuṇyatithau ${identityIast}mama ātmanaḥ śāstrokta phalaprāptyarthaṁ bhagavat-prītyarthaṁ pūjāṁ kariṣye.`;

  const english =
    `Om Vishnu, Vishnu, Vishnu. On this auspicious moment ${geo.en}, in Kaliyuga year ${kaliYugaYear}, ` +
    `Vikram Samvat ${day.vikramSamvat} (Shaka ${day.shakaSamvat}), ${day.samvatsara.name} Samvatsara, ` +
    `during ${day.ayana.name} and ${day.ritu.name} (${day.ritu.season}) season, ` +
    `in ${day.lunarMonth.name} month, ${paksha} Paksha, on ${tithi.name} (${day.vara.name}), ` +
    `under ${nakshatra.name} Nakshatra, ${yoga.name} Yoga, and ${karana.name} Karana, ` +
    `with Sun in ${suryaMeta.short} and Jupiter in ${guruMeta.short}, ` +
    `I ${identityEn}humbly offer this worship for clarity, harmony, and righteous grace.`;

  return {
    dateKey: day.dateKey,
    locationName: day.location.name,
    computedAtIso: evalDate.toISOString(),
    isLiveMoment,
    kaliYugaYear,
    suryaRashi: suryaMeta.short,
    guruRashi: guruMeta.short,
    devanagari,
    iast,
    english,
    components: {
      samvatsara: day.samvatsara.name,
      ayana: day.ayana.name,
      ritu: day.ritu.name,
      masa: day.lunarMonth.name,
      paksha,
      tithi: tithi.name,
      vara: day.vara.name,
      nakshatra: nakshatra.name,
      yoga: yoga.name,
      karana: karana.name,
      region: day.location.name,
    },
  };
}
