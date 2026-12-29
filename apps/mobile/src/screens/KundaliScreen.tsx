import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  computeAshtakoota,
  computeKundali,
  findMuhurats,
  formatTimeInTz,
  getCityById,
  MUHURAT_INTENT_LABELS,
  type MuhuratIntent,
} from '@surya/panchang-core';
import { useMobileApp } from '../context/MobileAppContext';
import { KundaliChartNative } from '../components/NativeVisuals';

export const KundaliScreen: React.FC = () => {
  const { location, dateKey, options, activeProfile, palette, fs } = useMobileApp();
  const [mode, setMode] = useState<'chart' | 'muhurat' | 'milan'>('chart');
  const [styleMode, setStyleMode] = useState<'north' | 'south'>('north');
  const [division, setDivision] = useState<'D1' | 'D9'>('D1');
  const [birthDate, setBirthDate] = useState('1995-05-14');
  const [birthTime, setBirthTime] = useState('09:30');
  const [intent, setIntent] = useState<MuhuratIntent>('griha-pravesh');

  const chart = useMemo(
    () =>
      computeKundali(
        /^\d{4}-\d{2}-\d{2}$/.test(birthDate) ? birthDate : '1995-05-14',
        /^\d{2}:\d{2}$/.test(birthTime) ? birthTime : '09:30',
        location,
        'lahiri'
      ),
    [birthDate, birthTime, location]
  );

  const partnerChart = useMemo(
    () => computeKundali('1996-11-22', '14:15', getCityById('mumbai'), 'lahiri'),
    []
  );

  const milan = useMemo(
    () =>
      computeAshtakoota(
        { moonRashiIndex: chart.moonRashiIndex, nakshatraIndex: chart.janmaNakshatraIndex },
        { moonRashiIndex: partnerChart.moonRashiIndex, nakshatraIndex: partnerChart.janmaNakshatraIndex }
      ),
    [chart, partnerChart]
  );

  const muhurats = useMemo(
    () => findMuhurats(intent, dateKey, 60, location, options, activeProfile ?? undefined),
    [intent, dateKey, location, options, activeProfile]
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.segRow}>
        {([
          ['chart', 'Kundali'],
          ['muhurat', 'Muhurat'],
          ['milan', 'Milan (36)'],
        ] as const).map(([id, label]) => (
          <Pressable
            key={id}
            onPress={() => setMode(id)}
            style={[
              styles.segBtn,
              {
                backgroundColor: mode === id ? palette.accent : palette.card,
                borderColor: mode === id ? palette.accent : palette.border,
              },
            ]}
          >
            <Text style={{ color: mode === id ? '#fff' : palette.ink, fontSize: fs(12), fontWeight: '700' }}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {mode === 'chart' && (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <View style={styles.inputRow}>
            <TextInput
              value={birthDate}
              onChangeText={setBirthDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={palette.muted}
              style={[styles.input, { backgroundColor: palette.bgSubtle, borderColor: palette.border, color: palette.ink }]}
            />
            <TextInput
              value={birthTime}
              onChangeText={setBirthTime}
              placeholder="HH:MM"
              placeholderTextColor={palette.muted}
              style={[styles.input, { backgroundColor: palette.bgSubtle, borderColor: palette.border, color: palette.ink }]}
            />
          </View>

          <View style={[styles.segRow, { marginVertical: 10 }]}>
            {(['north', 'south'] as const).map((st) => (
              <Pressable key={st} onPress={() => setStyleMode(st)} style={[styles.chip, { borderColor: styleMode === st ? palette.accent : palette.border }]}>
                <Text style={{ color: styleMode === st ? palette.accent : palette.muted, fontSize: fs(11), fontWeight: '700', textTransform: 'capitalize' }}>
                  {st} Indian
                </Text>
              </Pressable>
            ))}
            {(['D1', 'D9'] as const).map((dv) => (
              <Pressable key={dv} onPress={() => setDivision(dv)} style={[styles.chip, { borderColor: division === dv ? palette.accent : palette.border }]}>
                <Text style={{ color: division === dv ? palette.accent : palette.muted, fontSize: fs(11), fontWeight: '700' }}>
                  {dv}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ alignItems: 'center', marginVertical: 6 }}>
            <KundaliChartNative chart={chart} styleMode={styleMode} division={division} palette={palette} size={290} />
          </View>

          <Text style={{ color: palette.ink, fontSize: fs(14), fontWeight: '800', marginTop: 12 }}>
            Lagna: {chart.lagna.rashiName} · Moon: {chart.moonRashiName} · {chart.janmaNakshatraName} ({chart.janmaPada})
          </Text>
          <Text style={{ color: palette.muted, fontSize: fs(11), marginTop: 4 }}>
            Sade Sati: {chart.sadeSatiStatus.phase} — {chart.sadeSatiStatus.note}
          </Text>

          <View style={{ marginTop: 12, gap: 4 }}>
            {chart.grahas.map((g) => (
              <View key={g.id} style={[styles.rowBetween, { borderBottomWidth: 1, borderBottomColor: palette.border, paddingVertical: 6 }]}>
                <Text style={{ color: palette.ink, fontSize: fs(12), fontWeight: '700' }}>{g.name}</Text>
                <Text style={{ color: palette.muted, fontSize: fs(12) }}>
                  {g.rashiName} {g.degreeInSign.toFixed(1)}° · {g.nakshatraName} ({g.pada}) · H{g.house}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {mode === 'muhurat' && (
        <View style={{ gap: 10 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {MUHURAT_INTENT_LABELS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => setIntent(item.id)}
                style={[styles.chip, { backgroundColor: intent === item.id ? palette.accentSoft : palette.card, borderColor: intent === item.id ? palette.accent : palette.border }]}
              >
                <Text style={{ color: intent === item.id ? palette.accent : palette.muted, fontSize: fs(12), fontWeight: '700' }}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          {muhurats.slice(0, 10).map((m) => (
            <View key={m.dateKey} style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <View style={styles.rowBetween}>
                <Text style={{ color: palette.ink, fontSize: fs(15), fontWeight: '800' }}>{m.dateKey} · {m.weekday}</Text>
                <Text style={{ color: palette.good, fontSize: fs(12), fontWeight: '800' }}>{m.score}/100</Text>
              </View>
              <Text style={{ color: palette.muted, fontSize: fs(12), marginTop: 2 }}>{m.tithiName} · {m.nakshatraName}</Text>
              <Text style={{ color: palette.accent, fontSize: fs(12), fontWeight: '600', marginTop: 4 }}>
                {m.bestWindow.label}: {formatTimeInTz(m.bestWindow.startTime, location.ianaTimezone)} – {formatTimeInTz(m.bestWindow.endTime, location.ianaTimezone)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {mode === 'milan' && (
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={{ color: palette.accent, fontSize: fs(34), fontWeight: '800', textAlign: 'center' }}>
            {milan.totalScore} / {milan.maxScore}
          </Text>
          <Text style={{ color: palette.ink, fontSize: fs(16), fontWeight: '700', textAlign: 'center', marginBottom: 4 }}>
            {milan.verdict}
          </Text>
          <Text style={{ color: palette.muted, fontSize: fs(12), textAlign: 'center', marginBottom: 12 }}>
            {milan.summary}
          </Text>
          {milan.kootas.map((k) => (
            <View key={k.name} style={[styles.rowBetween, { borderBottomWidth: 1, borderBottomColor: palette.border, paddingVertical: 8 }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.ink, fontSize: fs(13), fontWeight: '700' }}>{k.name} ({k.sanskrit})</Text>
                <Text style={{ color: palette.muted, fontSize: fs(11) }}>{k.aValue} ↔ {k.bValue}</Text>
              </View>
              <Text style={{ color: palette.good, fontSize: fs(13), fontWeight: '800' }}>{k.points}/{k.maxPoints}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 14, gap: 12, paddingBottom: 32 },
  segRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  segBtn: { flex: 1, borderWidth: 1, borderRadius: 12, paddingVertical: 9, alignItems: 'center' },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  card: { borderWidth: 1, borderRadius: 18, padding: 14 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
