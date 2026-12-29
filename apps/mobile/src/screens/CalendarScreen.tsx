import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { computeYearFestivals, getMonthDays } from '@surya/panchang-core';
import { useMobileApp } from '../context/MobileAppContext';

export const CalendarScreen: React.FC<{ onSelectDay: () => void }> = ({ onSelectDay }) => {
  const { location, options, dateKey, setDateKey, palette, fs } = useMobileApp();
  const [year, setYear] = useState(() => Number(dateKey.slice(0, 4)));
  const [month, setMonth] = useState(() => Number(dateKey.slice(5, 7)));

  const days = useMemo(() => getMonthDays(year, month, location, options), [year, month, location, options]);
  const festMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of computeYearFestivals(year, location, options)) {
      if (f.category === 'major' || f.category === 'ekadashi') m.set(f.dateKey, 1);
    }
    return m;
  }, [year, location, options]);

  const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, 1))
  );

  const stepMonth = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    setYear(y);
    setMonth(m);
  };

  const padCount = days[0]?.weekdayIndex ?? 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => stepMonth(-1)} style={[styles.navBtn, { borderColor: palette.border }]}>
            <Text style={{ color: palette.ink, fontSize: fs(16), fontWeight: '700' }}>‹</Text>
          </Pressable>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: palette.ink, fontSize: fs(20), fontWeight: '800' }}>{monthLabel}</Text>
            <Text style={{ color: palette.muted, fontSize: fs(11) }}>
              {days[0]?.lunarMonth.name} · {options.calendarSystem}
            </Text>
          </View>
          <Pressable onPress={() => stepMonth(1)} style={[styles.navBtn, { borderColor: palette.border }]}>
            <Text style={{ color: palette.ink, fontSize: fs(16), fontWeight: '700' }}>›</Text>
          </Pressable>
        </View>

        <View style={styles.weekRow}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
            <Text key={i} style={[styles.weekCell, { color: palette.muted, fontSize: fs(11) }]}>
              {w}
            </Text>
          ))}
        </View>

        <View style={styles.grid}>
          {Array.from({ length: padCount }).map((_, i) => (
            <View key={`pad-${i}`} style={styles.cell} />
          ))}
          {days.map((d) => {
            const num = Number(d.dateKey.slice(8, 10));
            const selected = d.dateKey === dateKey;
            const hasFest = festMap.has(d.dateKey);
            return (
              <Pressable
                key={d.dateKey}
                onPress={() => {
                  setDateKey(d.dateKey);
                  onSelectDay();
                }}
                style={[
                  styles.cell,
                  styles.dayCell,
                  {
                    backgroundColor: selected ? palette.accentSoft : palette.bgSubtle,
                    borderColor: selected ? palette.accent : hasFest ? palette.gold : palette.border,
                  },
                ]}
              >
                <Text style={{ color: palette.ink, fontSize: fs(13), fontWeight: '800' }}>{num}</Text>
                <Text numberOfLines={1} style={{ color: palette.muted, fontSize: fs(8) }}>
                  {d.tithi.number} {d.paksha[0]}
                </Text>
                {hasFest && <View style={[styles.dot, { backgroundColor: palette.accent }]} />}
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: 18, padding: 14 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  navBtn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6 },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekCell: { flex: 1, textAlign: 'center', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.285%', padding: 2 },
  dayCell: { borderWidth: 1, borderRadius: 10, minHeight: 54, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
});
