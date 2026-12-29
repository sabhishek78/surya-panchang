import type { PanchangDay, SankalpaResult } from './types';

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
 * Auto-generates an authentic daily Puja Sankalpa pre-filled with the user's exact
 * Samvatsara, Ayana, Ritu, Masa, Paksha, Tithi, Vara, Nakshatra, Yoga, Karana, and city.
 */
export function generateDailySankalpa(day: PanchangDay): SankalpaResult {
  const geo = getGeographicPhrase(day);
  const pakshaDev = day.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण';
  const pakshaIast = day.paksha === 'Shukla' ? 'śukla' : 'kṛṣṇa';
  const varaShort = day.vara.sanskrit.split(' ')[0];

  const devanagari =
    `ॐ विष्णुर्विष्णुर्विष्णुः। अद्य ब्रह्मणो द्वितीयपरार्धे श्रीश्वेतवाराहकल्पे वैवस्वतमन्वन्तरे ` +
    `अष्टाविंशतितमे कलियुगे प्रथमचरणे ${geo.dev} ` +
    `विक्रम संवत् ${day.vikramSamvat} शालिवाहन शाके ${day.shakaSamvat} ` +
    `${day.samvatsara.sanskrit} नाम संवत्सरे, ${day.ayana.sanskrit}, ${day.ritu.sanskrit}, ` +
    `${day.lunarMonth.sanskrit} मासे, ${pakshaDev} पक्षे, ` +
    `${day.tithi.sanskrit} शुभतिथौ, ${varaShort} वासरे, ` +
    `${day.nakshatra.sanskrit} नक्षत्रे, ${day.yoga.sanskrit} योगे, ` +
    `${day.karana.sanskrit} करणे एवं गुणविशेषण विशिष्टायां शुभपुण्यतिथौ मम आत्मनः श्रुतिस्मृतिपुराणोक्त फलप्राप्त्यर्थं पूजां करिष्ये।`;

  const iast =
    `Om Viṣṇur Viṣṇur Viṣṇuḥ. Adya brahmaṇo dvitīyaparārdhe śrī-śvetavārāhakalpe vaivasvata-manvantare ` +
    `aṣṭāviṁśatitame kaliyuge prathama-caraṇe ${geo.iast}, ` +
    `Vikrama Saṁvat ${day.vikramSamvat}, Śaka ${day.shakaSamvat}, ` +
    `${day.samvatsara.name} nāma saṁvatsare, ${day.ayana.name}, ${day.ritu.name} ṛtau, ` +
    `${day.lunarMonth.name} māse, ${pakshaIast} pakṣe, ` +
    `${day.tithi.name} śubhatithau, ${day.vara.name} vāsare, ` +
    `${day.nakshatra.name} nakṣatre, ${day.yoga.name} yoge, ` +
    `${day.karana.name} karaṇe — evaṁ guṇaviśeṣaṇa viśiṣṭāyāṁ śubhapuṇyatithau mama ātmanaḥ śāstrokta phalaprāptyarthaṁ pūjāṁ kariṣye.`;

  const english =
    `Om Vishnu, Vishnu, Vishnu. On this auspicious day ${geo.en}, in Vikram Samvat ${day.vikramSamvat} ` +
    `(Shaka ${day.shakaSamvat}), ${day.samvatsara.name} Samvatsara, during ${day.ayana.name} and ${day.ritu.name} (${day.ritu.season}) season, ` +
    `in the lunar month of ${day.lunarMonth.name}, ${day.paksha} Paksha, on ${day.tithi.name} (${day.vara.name}), ` +
    `under ${day.nakshatra.name} Nakshatra, ${day.yoga.name} Yoga, and ${day.karana.name} Karana, ` +
    `I humbly offer this worship for clarity, wellbeing, harmony, and righteous grace.`;

  return {
    dateKey: day.dateKey,
    locationName: day.location.name,
    devanagari,
    iast,
    english,
    components: {
      samvatsara: day.samvatsara.name,
      ayana: day.ayana.name,
      ritu: day.ritu.name,
      masa: day.lunarMonth.name,
      paksha: day.paksha,
      tithi: day.tithi.name,
      vara: day.vara.name,
      nakshatra: day.nakshatra.name,
      yoga: day.yoga.name,
      karana: day.karana.name,
      region: day.location.name,
    },
  };
}
