import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  addDaysToDateKey,
  computePersonalGuidance,
  formatTimeInTz,
  getVedicTime,
} from '@surya/panchang-core';
import { useMobileApp } from '../context/MobileAppContext';
import { DayTimelineNative, MoonOrbNative } from '../components/NativeVisuals';

export const TodayScreen: React.FC = () => {
  const {
    panchangDay: day,
    secondaryPanchangDay: secDay,
    palette,
    fs,
    now,
    setDateKey,
    jumpToToday,
    activeProfile,
  } = useMobileApp();

  const tz = day.location.ianaTimezone;
  const [slotTab, setSlotTab] = useState<'choghadiya' | 'hora'>('choghadiya');
  const vedic = useMemo(() => getVedicTime(now, day.sunrise), [now, day.sunrise]);
  const personal = useMemo(
    () => (activeProfile ? computePersonalGuidance(day, activeProfile) : null),
    [day, activeProfile]
  );

  const rahu = day.muhurats.find((m) => m.id === 'rahu-kaal');
  const abhijit = day.muhurats.find((m) => m.id === 'abhijit-muhurta');

  const handleShare = async () => {
    const msg =
      `✦ Surya Panchang · ${day.location.name} (${day.dateKey})\n` +
      `${day.lunarMonth.name} · ${day.paksha} Paksha · VS ${day.vikramSamvat}\n` +
      `Tithi: ${day.tithi.name} (until ${formatTimeInTz(day.tithi.endTime, tz)})\n` +
      `Nakshatra: ${day.nakshatra.name} (until ${formatTimeInTz(day.nakshatra.endTime, tz)})\n` +
      `Sunrise: ${formatTimeInTz(day.sunrise, tz)} | Sunset: ${formatTimeInTz(day.sunset, tz)}\n` +
      (abhijit ? `Abhijit: ${formatTimeInTz(abhijit.startTime, tz)}–${formatTimeInTz(abhijit.endTime, tz)}\n` : '') +
      (rahu ? `Rahu Kaal: ${formatTimeInTz(rahu.startTime, tz)}–${formatTimeInTz(rahu.endTime, tz)}` : '');
    await Share.share({ message: msg });
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Date Stepper */}
      <View style={styles.rowBetween}>
        <View style={styles.rowGap}>
          <Pressable
            onPress={() => setDateKey(addDaysToDateKey(day.dateKey, -1))}
            style={[styles.pillBtn, { backgroundColor: palette.card, borderColor: palette.border }]}
          >
            <Text style={{ color: palette.ink, fontSize: fs(13), fontWeight: '700' }}>‹ Prev</Text>
          </Pressable>
          <Pressable
            onPress={jumpToToday}
            style={[styles.pillBtn, { backgroundColor: palette.accentSoft, borderColor: palette.accent }]}
          >
            <Text style={{ color: palette.accent, fontSize: fs(12), fontWeight: '700' }}>{day.dateKey}</Text>
          </Pressable>
          <Pressable
            onPress={() => setDateKey(addDaysToDateKey(day.dateKey, 1))}
            style={[styles.pillBtn, { backgroundColor: palette.card, borderColor: palette.border }]}
          >
            <Text style={{ color: palette.ink, fontSize: fs(13), fontWeight: '700' }}>Next ›</Text>
          </Pressable>
        </View>
        <Pressable onPress={handleShare} style={[styles.shareBtn, { backgroundColor: palette.accent }]}>
          <Text style={{ color: '#fff', fontSize: fs(12), fontWeight: '700' }}>Share</Text>
        </Pressable>
      </View>

      {/* Hero Card */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <View style={styles.heroTop}>
          <MoonOrbNative elongation={day.moonElongation} size={68} />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={{ color: palette.accent, fontSize: fs(11), fontWeight: '700', letterSpacing: 1 }}>
              {day.lunarMonth.name.toUpperCase()} · {day.paksha.toUpperCase()} PAKSHA
            </Text>
            <Text style={{ color: palette.ink, fontSize: fs(26), fontWeight: '800', marginTop: 2 }}>
              {day.tithi.name}
            </Text>
            <Text style={{ color: palette.muted, fontSize: fs(13), marginTop: 2 }}>
              {day.tithi.sanskrit} · Ends {formatTimeInTz(day.tithi.endTime, tz)}
            </Text>
          </View>
        </View>

        <View style={[styles.metricsGrid, { borderTopColor: palette.border }]}>
          <View style={styles.metric}>
            <Text style={[styles.metricLabel, { color: palette.muted, fontSize: fs(10) }]}>SUNRISE</Text>
            <Text style={[styles.metricVal, { color: palette.ink, fontSize: fs(14) }]}>{formatTimeInTz(day.sunrise, tz)}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={[styles.metricLabel, { color: palette.muted, fontSize: fs(10) }]}>SUNSET</Text>
            <Text style={[styles.metricVal, { color: palette.ink, fontSize: fs(14) }]}>{formatTimeInTz(day.sunset, tz)}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={[styles.metricLabel, { color: palette.muted, fontSize: fs(10) }]}>VEDIC TIME</Text>
            <Text style={[styles.metricVal, { color: palette.accent, fontSize: fs(13) }]}>
              {vedic.ghati}G {vedic.pala}P
            </Text>
          </View>
        </View>

        {day.festivals.length > 0 && (
          <View style={[styles.banner, { backgroundColor: palette.accentSoft }]}>
            <Text style={{ color: palette.accent, fontSize: fs(12), fontWeight: '700' }}>
              ✦ {day.festivals.map((f) => f.name).join(' · ')}
            </Text>
          </View>
        )}
      </View>

      {/* Live 24h Day-Arc Timeline */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.sectionTitle, { color: palette.ink, fontSize: fs(17) }]}>24-Hour Muhurat Timeline</Text>
        <Text style={{ color: palette.muted, fontSize: fs(11), marginBottom: 10 }}>
          Green: Shubh · Red: Rahu/Yamaganda/Gulika · Line: Now
        </Text>
        <DayTimelineNative day={day} now={now} palette={palette} />
        <View style={styles.muhList}>
          {day.muhurats
            .filter((m) => ['abhijit-muhurta', 'amrit-kaal', 'rahu-kaal', 'yamaganda'].includes(m.id))
            .map((m) => (
              <View key={m.id} style={[styles.muhRow, { backgroundColor: palette.bgSubtle, borderColor: palette.border }]}>
                <Text style={{ color: m.kind === 'auspicious' ? palette.good : palette.bad, fontSize: fs(13), fontWeight: '700' }}>
                  {m.name}
                </Text>
                <Text style={{ color: palette.ink, fontSize: fs(12), fontWeight: '600' }}>
                  {formatTimeInTz(m.startTime, tz)} – {formatTimeInTz(m.endTime, tz)}
                </Text>
              </View>
            ))}
        </View>
      </View>

      {/* Personal Tarabala & Chandrabala */}
      {personal && (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: palette.ink, fontSize: fs(17) }]}>
              For {personal.profile.name}
            </Text>
            <Text style={{ color: palette.good, fontSize: fs(13), fontWeight: '800' }}>
              {personal.overallScore}/100
            </Text>
          </View>
          <Text style={{ color: palette.muted, fontSize: fs(12), marginTop: 4 }}>{personal.overallSummary}</Text>
          <Text style={{ color: palette.ink, fontSize: fs(12), marginTop: 8, fontWeight: '600' }}>
            Tarabala: {personal.tarabala.name} · Chandrabala: House {personal.chandrabala.house}
          </Text>
        </View>
      )}

      {/* Dual-City NRI strip */}
      {secDay && (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.ink, fontSize: fs(16), marginBottom: 8 }]}>
            Dual-City NRI View
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[day, secDay].map((d) => (
              <View key={d.location.id} style={[styles.nriBox, { backgroundColor: palette.bgSubtle, borderColor: palette.border }]}>
                <Text style={{ color: palette.ink, fontSize: fs(13), fontWeight: '700' }}>{d.location.name}</Text>
                <Text style={{ color: palette.muted, fontSize: fs(11) }}>
                  Sunrise {formatTimeInTz(d.sunrise, d.location.ianaTimezone)}
                </Text>
                <Text style={{ color: palette.accent, fontSize: fs(12), fontWeight: '600', marginTop: 4 }}>
                  {d.tithi.name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Five Limbs */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.sectionTitle, { color: palette.ink, fontSize: fs(17), marginBottom: 8 }]}>
          Five Limbs (Panchangam)
        </Text>
        {[
          { label: 'Tithi', el: day.tithi },
          { label: 'Nakshatra', el: day.nakshatra },
          { label: 'Yoga', el: day.yoga },
          { label: 'Karana', el: day.karana },
        ].map((item) => (
          <View key={item.label} style={[styles.limbRow, { borderBottomColor: palette.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.accent, fontSize: fs(10), fontWeight: '700' }}>
                {item.label.toUpperCase()}
              </Text>
              <Text style={{ color: palette.ink, fontSize: fs(15), fontWeight: '700' }}>
                {item.el.name} <Text style={{ color: palette.muted, fontWeight: '500' }}>{item.el.sanskrit}</Text>
              </Text>
              <Text style={{ color: palette.muted, fontSize: fs(11), marginTop: 2 }}>{item.el.meaning}</Text>
            </View>
            <Text style={{ color: palette.ink, fontSize: fs(11), fontWeight: '600' }}>
              → {formatTimeInTz(item.el.endTime, tz)}
            </Text>
          </View>
        ))}
      </View>

      {/* Choghadiya & Hora */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: palette.ink, fontSize: fs(17) }]}>Choghadiya & Hora</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(['choghadiya', 'hora'] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => setSlotTab(t)}
                style={[
                  styles.smallTab,
                  {
                    backgroundColor: slotTab === t ? palette.accentSoft : palette.bgSubtle,
                    borderColor: slotTab === t ? palette.accent : palette.border,
                  },
                ]}
              >
                <Text style={{ color: slotTab === t ? palette.accent : palette.muted, fontSize: fs(11), fontWeight: '700', textTransform: 'capitalize' }}>
                  {t}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={{ marginTop: 10, gap: 6 }}>
          {slotTab === 'choghadiya'
            ? day.choghadiya.slice(0, 8).map((s) => (
                <View key={s.index} style={[styles.muhRow, { backgroundColor: palette.bgSubtle, borderColor: palette.border }]}>
                  <Text style={{ color: s.quality === 'avoid' ? palette.bad : palette.good, fontSize: fs(13), fontWeight: '700' }}>
                    {s.name} ({s.quality})
                  </Text>
                  <Text style={{ color: palette.ink, fontSize: fs(11) }}>
                    {formatTimeInTz(s.startTime, tz)} – {formatTimeInTz(s.endTime, tz)}
                  </Text>
                </View>
              ))
            : day.horas.slice(0, 12).map((h) => (
                <View key={h.index} style={[styles.muhRow, { backgroundColor: palette.bgSubtle, borderColor: palette.border }]}>
                  <Text style={{ color: palette.ink, fontSize: fs(13), fontWeight: '700' }}>
                    {h.planet} <Text style={{ color: palette.muted, fontWeight: '400' }}>{h.sanskrit}</Text>
                  </Text>
                  <Text style={{ color: palette.ink, fontSize: fs(11) }}>
                    {formatTimeInTz(h.startTime, tz)}
                  </Text>
                </View>
              ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 14, gap: 14, paddingBottom: 32 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillBtn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  shareBtn: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 7 },
  card: { borderWidth: 1, borderRadius: 18, padding: 15 },
  heroTop: { flexDirection: 'row', alignItems: 'center' },
  metricsGrid: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, marginTop: 14, paddingTop: 12 },
  metric: { flex: 1 },
  metricLabel: { fontWeight: '700', letterSpacing: 0.6 },
  metricVal: { fontWeight: '800', marginTop: 2 },
  banner: { marginTop: 12, padding: 10, borderRadius: 10 },
  sectionTitle: { fontWeight: '800' },
  muhList: { marginTop: 10, gap: 6 },
  muhRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9 },
  nriBox: { flex: 1, borderWidth: 1, borderRadius: 12, padding: 10 },
  limbRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },
  smallTab: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
});
