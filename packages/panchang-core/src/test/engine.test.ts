import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as Astronomy from 'astronomy-engine';
import {
  buildWidgetPayload,
  computeAshtakoota,
  computeKundali,
  computePanchangDay,
  computePanchakaMod9,
  computePrashnaNow,
  computePratyantardashas,
  computeYearEclipses,
  computeYearFestivals,
  findMuhurats,
  findNearestCity,
  findNextLunarAnniversaries,
  generateDailySankalpa,
  generateFestivalsIcs,
  getAyanamsaDeg,
  getBodyTropicalLonECT,
  getCityById,
  GLOBAL_CITIES,
  getVedicTime,
  normalizeDeg,
  wrapSignedDeg,
} from '../index';

describe('@surya/panchang-core astronomical & Vedic engine', () => {
  it('matches True Ecliptic of Date frame between SunPosition and EQJ->ECT rotation', () => {
    const dt = new Date('2026-12-28T12:00:00Z');
    const t = Astronomy.MakeTime(dt);
    const sunPos = Astronomy.SunPosition(t).elon;
    const vec = Astronomy.RotateVector(
      Astronomy.Rotation_EQJ_ECT(t),
      Astronomy.GeoVector(Astronomy.Body.Sun, t, true)
    );
    const rotLon = normalizeDeg((Math.atan2(vec.y, vec.x) * 180) / Math.PI);
    assert.ok(Math.abs(wrapSignedDeg(sunPos - rotLon)) < 0.02, `Sun frame mismatch: ${sunPos} vs ${rotLon}`);

    // Lahiri Ayanamsa sanity check for late 2026 (~24.23°)
    const ay = getAyanamsaDeg(dt, 'lahiri');
    assert.ok(ay > 24.15 && ay < 24.3, `Unexpected Lahiri ayanamsa: ${ay}`);
  });

  it('orders sunrise chronologically from Tokyo -> Varanasi -> London -> New York', () => {
    const dateKey = '2026-12-28';
    const tokyo = computePanchangDay(dateKey, getCityById('tokyo'));
    const varanasi = computePanchangDay(dateKey, getCityById('varanasi'));
    const london = computePanchangDay(dateKey, getCityById('london'));
    const ny = computePanchangDay(dateKey, getCityById('new-york'));

    assert.ok(tokyo.sunrise < varanasi.sunrise);
    assert.ok(varanasi.sunrise < london.sunrise);
    assert.ok(london.sunrise < ny.sunrise);
  });

  it('computes valid Tithi/Nakshatra/Yoga/Karana spans and Vedic time', () => {
    const day = computePanchangDay('2026-12-28', getCityById('varanasi'));
    assert.ok(day.tithi.startTime < day.sunrise);
    assert.ok(day.tithi.endTime > day.sunrise);
    assert.ok(day.nakshatra.startTime < day.sunrise);
    assert.ok(day.nakshatra.endTime > day.sunrise);
    assert.ok(day.yoga.endTime > day.yoga.startTime);
    assert.ok(day.karana.endTime > day.karana.startTime);
    assert.equal(day.choghadiya.length, 16);
    assert.equal(day.horas.length, 24);
    assert.ok(day.muhurats.length >= 9);

    const vt = getVedicTime(new Date(day.sunrise.getTime() + 2 * 3600000), day.sunrise);
    assert.equal(vt.ghati, 5); // 120 minutes / 24 min = 5 Ghati
  });

  it('computes 2026 & 2027 festivals including Makar Sankranti, Ekadashi Parana, and Diwali', () => {
    const varanasi = getCityById('varanasi');
    const f2026 = computeYearFestivals(2026, varanasi);
    const f2027 = computeYearFestivals(2027, varanasi);

    const makar2026 = f2026.find((f) => f.id === 'sankranti-9');
    const makar2027 = f2027.find((f) => f.id === 'sankranti-9');
    assert.ok(makar2026 && (makar2026.dateKey === '2026-01-14' || makar2026.dateKey === '2026-01-15'));
    assert.ok(makar2027 && (makar2027.dateKey === '2027-01-14' || makar2027.dateKey === '2027-01-15'));

    const ekadashis = f2026.filter((f) => f.category === 'ekadashi');
    assert.ok(ekadashis.length >= 20, `Expected >=20 Ekadashis, got ${ekadashis.length}`);
    for (const ek of ekadashis) {
      assert.ok(ek.paranaWindow && ek.paranaWindow.end > ek.paranaWindow.start, `Bad parana on ${ek.name}`);
    }

    const diwali2026 = f2026.find((f) => f.id === 'diwali');
    assert.ok(diwali2026, 'Diwali 2026 must be detected');
    assert.ok(diwali2026.dateKey.startsWith('2026-11') || diwali2026.dateKey.startsWith('2026-10'));
  });

  it('generates Kundali, 120-year Vimshottari Dasha, and 36-Guna Ashtakoota', () => {
    const kA = computeKundali('1995-05-14', '09:30', getCityById('delhi'));
    const kB = computeKundali('1996-11-22', '14:15', getCityById('mumbai'));
    assert.equal(kA.grahas.length, 9);
    assert.ok(kA.lagna.rashiIndex >= 0 && kA.lagna.rashiIndex < 12);
    assert.equal(kA.dashas.length, 9);
    const totalDashaYears = kA.dashas.reduce((s, d) => s + d.years, 0);
    assert.ok(totalDashaYears > 100 && totalDashaYears <= 120.1, `Unexpected Dasha sum: ${totalDashaYears}`);

    const milan = computeAshtakoota(
      { moonRashiIndex: kA.moonRashiIndex, nakshatraIndex: kA.janmaNakshatraIndex },
      { moonRashiIndex: kB.moonRashiIndex, nakshatraIndex: kB.janmaNakshatraIndex }
    );
    assert.ok(milan.totalScore >= 0 && milan.totalScore <= 36);
    assert.equal(milan.kootas.length, 8);
  });

  it('generates daily Sankalpa, Muhurat suggestions, lunar anniversaries, Widget payload, and RFC-5545 ICS', () => {
    const varanasi = getCityById('varanasi');
    const day = computePanchangDay('2026-12-28', varanasi);
    const sankalpa = generateDailySankalpa(day);
    assert.ok(sankalpa.devanagari.includes('संवत्सरे'));
    assert.ok(sankalpa.iast.length > 50);
    assert.ok(sankalpa.english.includes('Varanasi'));

    const muhurats = findMuhurats('griha-pravesh', '2026-12-28', 60, varanasi);
    assert.ok(muhurats.length > 0);

    const anns = findNextLunarAnniversaries(
      [
        {
          id: 'p1',
          name: 'Aarav',
          relation: 'Self',
          birthDateIso: '1995-05-14',
          birthTime: '09:30',
          birthLocationId: 'delhi',
          janmaNakshatraIndex: 14,
          janmaRashiIndex: 6,
        },
      ],
      varanasi,
      new Date('2026-12-28T06:00:00Z')
    );
    assert.equal(anns.length, 1);

    const payload = buildWidgetPayload(day, day.sunrise);
    assert.equal(payload.cityName, 'Varanasi');

    const ics = generateFestivalsIcs(computeYearFestivals(2026, varanasi).slice(0, 5), varanasi);
    assert.ok(ics.startsWith('BEGIN:VCALENDAR'));
    assert.ok(ics.endsWith('END:VCALENDAR'));
  });

  it('passes 2025-2030 multi-year festival regression suite in Varanasi', () => {
    const varanasi = getCityById('varanasi');
    const requiredIds = [
      'sankranti-9',
      'basant-panchami',
      'maha-shivaratri',
      'holi-dhulandi',
      'ugadi-gudi-padwa',
      'ram-navami',
      'akshaya-tritiya',
      'janmashtami',
      'ganesh-chaturthi',
      'sharad-navaratri',
      'durga-ashtami',
      'vijayadashami',
      'karwa-chauth',
      'dhanteras',
      'diwali',
      'govardhan-puja',
      'bhai-dooj',
      'geeta-jayanti',
    ];

    for (const year of [2025, 2026, 2027, 2028, 2029, 2030]) {
      const fests = computeYearFestivals(year, varanasi);
      for (const id of requiredIds) {
        assert.ok(
          fests.some((f) => f.id === id),
          `Missing festival ${id} in year ${year} (Varanasi)`
        );
      }
      const eks = fests.filter((f) => f.category === 'ekadashi');
      assert.ok(eks.length >= 20, `Year ${year}: expected >=20 Ekadashis, got ${eks.length}`);
      for (const ek of eks) {
        assert.ok(ek.paranaWindow && ek.paranaWindow.end > ek.paranaWindow.start, `Bad parana in ${year}: ${ek.name}`);
      }
    }
  });

  it('validates 2026 festivals across multiple global timezones and moonrise on Sankashti', () => {
    for (const cityId of ['varanasi', 'mumbai', 'new-york', 'london', 'sydney']) {
      const city = getCityById(cityId);
      const fests = computeYearFestivals(2026, city);
      assert.ok(fests.some((f) => f.id === 'diwali'), `Missing Diwali 2026 in ${city.name}`);
      assert.ok(fests.some((f) => f.id === 'sankranti-9'), `Missing Makar Sankranti 2026 in ${city.name}`);
      const eks = fests.filter((f) => f.category === 'ekadashi');
      assert.ok(eks.length >= 20, `Too few Ekadashis in ${city.name}: ${eks.length}`);
      for (const ek of eks) {
        assert.ok(ek.paranaWindow && ek.paranaWindow.end > ek.paranaWindow.start, `Bad parana in ${city.name}: ${ek.name}`);
      }
      const karwa = fests.find((f) => f.id === 'karwa-chauth');
      assert.ok(karwa?.moonriseTime instanceof Date, `Expected moonriseTime on Karwa Chauth in ${city.name}`);
    }
  });

  it('computes 2026 eclipses (Grahan) with Sutak and supports 120+ cities & nearest-city lookup', () => {
    const varanasi = getCityById('varanasi');
    const eclipses = computeYearEclipses(2026, varanasi);
    const marchLunar = eclipses.find((e) => e.kind === 'lunar' && e.dateKey === '2026-03-03');
    assert.ok(marchLunar, 'Expected March 3, 2026 lunar eclipse');
    assert.ok(marchLunar.startTime < marchLunar.peakTime && marchLunar.peakTime < marchLunar.endTime);
    if (marchLunar.visibleLocally && marchLunar.eclipseType !== 'penumbral') {
      assert.ok(marchLunar.sutakStart && marchLunar.sutakEnd && marchLunar.sutakStart < marchLunar.startTime);
    }

    assert.ok(GLOBAL_CITIES.length >= 120, `Expected >=120 cities, got ${GLOBAL_CITIES.length}`);
    assert.equal(findNearestCity(19.08, 72.88).id, 'mumbai');
  });

  it('verifies SAV === 337, Pratyantardasha sum, True vs Mean Rahu, and Prashna moment chart', () => {
    const kMean = computeKundali('1995-05-14', '09:30', getCityById('delhi'), 'lahiri', 'mean');
    const kTrue = computeKundali('1995-05-14', '09:30', getCityById('delhi'), 'lahiri', 'true');
    const savSum = kMean.savByRashi.reduce((a, b) => a + b, 0);
    assert.equal(savSum, 337, `Expected classical SAV total 337, got ${savSum}`);
    assert.ok(kMean.gulika.rashiIndex >= 0 && kMean.gulika.rashiIndex < 12);
    assert.ok(kMean.trisphuta.rashiIndex >= 0 && kMean.trisphuta.rashiIndex < 12);
    assert.equal(kMean.grahas.every((g) => Boolean(g.dignity && g.avastha)), true);
    assert.ok(kTrue.grahas.find((g) => g.id === 'Rahu')!.siderealLon !== kMean.grahas.find((g) => g.id === 'Rahu')!.siderealLon);

    const ad = kMean.dashas[0].antardashas[0];
    const pds = computePratyantardashas(ad);
    assert.equal(pds.length, 9);
    const pdSpanMs = pds[8].endDate.getTime() - pds[0].startDate.getTime();
    const adSpanMs = ad.endDate.getTime() - ad.startDate.getTime();
    assert.ok(Math.abs(pdSpanMs - adSpanMs) < 5000, 'Pratyantardasha span must match Antardasha span');

    const prashna = computePrashnaNow(getCityById('varanasi'), new Date('2026-12-29T06:00:00Z'), 5);
    assert.equal(prashna.arudhaRashiIndex, 4); // Simha
    assert.equal(prashna.chart.savByRashi.reduce((a, b) => a + b, 0), 337);
  });

  it('verifies classical 14x14 Yoni, 7x7 Maitri, Nadi/Bhakoot Parihara cancellations', () => {
    // Ashwini (0, Horse) vs Hasta (12, Buffalo) -> Yoni enemy = 0
    const yoniEnemy = computeAshtakoota(
      { moonRashiIndex: 0, nakshatraIndex: 0 },
      { moonRashiIndex: 5, nakshatraIndex: 12 }
    );
    assert.equal(yoniEnemy.kootas.find((k) => k.name === 'Yoni')?.points, 0);

    // Same Rashi (Mesha 0) with different Nakshatras (Ashwini 0 & Bharani 1) -> Bhakoot 7, distinct Nadi 8
    // Same Nadi (Ashwini 0 & Punarvasu 6 -> both Adi) in different Rashis -> Nadi 0 (no cancellation)
    const nadiClash = computeAshtakoota(
      { moonRashiIndex: 0, nakshatraIndex: 0 },
      { moonRashiIndex: 2, nakshatraIndex: 6 }
    );
    assert.equal(nadiClash.kootas.find((k) => k.name === 'Nadi')?.points, 0);

    // Same Rashi (Mesha 0) & Same Nadi (Ashwini 0 Adi vs U.Phalguni? Use Ashwini 0 & Hasta 12 -> both Adi; same Rashi cancellation check: Mesha 0 Ashwini(0) vs Simha 4? Use same Rashi Ashwini(0)+Ardra(5) not same rashi; Krittika(2) in Mesha(0) & Rohini(3) in Vrishabha(1) -> Nadi both Antya, different rashi. Valid same-rashi same-nadi: same Nakshatra different pada!)
    const nadiCancelled = computeAshtakoota(
      { moonRashiIndex: 0, nakshatraIndex: 0, pada: 1 },
      { moonRashiIndex: 0, nakshatraIndex: 0, pada: 2 }
    );
    assert.equal(nadiCancelled.kootas.find((k) => k.name === 'Nadi')?.points, 8);
    assert.ok(nadiCancelled.cancellations.length >= 1);

    // Mutual enemy lords: Sun (Simha 4) vs Saturn (Makara 9) -> Maitri = 0
    const maitriEnemy = computeAshtakoota(
      { moonRashiIndex: 4, nakshatraIndex: 9 },
      { moonRashiIndex: 9, nakshatraIndex: 20 }
    );
    assert.equal(maitriEnemy.kootas.find((k) => k.name === 'Graha Maitri')?.points, 0);
  });

  it('verifies live Tatkalika Sankalpa, Varjyam, Shivavasa, Agnivasa, Disha Shoola, Panchaka mod 9, and disc-center sunrise', () => {
    const varanasi = getCityById('varanasi');
    const dayUpper = computePanchangDay('2026-12-29', varanasi, { sunriseMode: 'upper-limb' });
    const dayCenter = computePanchangDay('2026-12-29', varanasi, { sunriseMode: 'disc-center' });

    // True disc center sunrise occurs ~1.5–4 minutes after apparent upper-limb sunrise
    const srDiffSec = (dayCenter.sunrise.getTime() - dayUpper.sunrise.getTime()) / 1000;
    assert.ok(srDiffSec > 60 && srDiffSec < 300, `Unexpected sunrise mode delta: ${srDiffSec}s`);

    assert.ok(dayUpper.muhurats.some((m) => m.id === 'varjyam'), 'Expected Varjyam window');
    assert.ok(dayUpper.shivavasa.location.length > 0);
    assert.ok(dayUpper.agnivasa.location.length > 0);
    assert.ok(dayUpper.dishaShoola.direction.length > 0);

    const p9 = computePanchakaMod9(1, 0, 1, 1); // 4 = Raja Panchaka
    assert.equal(p9.status, 'avoid');
    assert.equal(p9.name, 'Raja Panchaka');

    // Live Tatkalika Sankalpa right after Tithi transition must differ from sunrise Tithi
    const afterEnd = new Date(dayUpper.tithi.endTime.getTime() + 10 * 60000);
    const liveSankalpa = generateDailySankalpa(dayUpper, { atTime: afterEnd, gotra: 'Kashyapa', devoteeName: 'Rama' });
    assert.equal(liveSankalpa.isLiveMoment, true);
    assert.notEqual(liveSankalpa.components.tithi, dayUpper.tithi.name);
    assert.ok(liveSankalpa.devanagari.includes('Kashyapa'));
    assert.ok(liveSankalpa.kaliYugaYear > 5100);
    assert.ok(liveSankalpa.devanagari.includes('यां') || liveSankalpa.devanagari.includes('व्यां') || liveSankalpa.devanagari.includes('थ्यां') || liveSankalpa.devanagari.includes('ष्ट्यां') || liveSankalpa.devanagari.includes('म्यां') || liveSankalpa.devanagari.includes('श्यां'));
  });
});
